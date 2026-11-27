import json
from uuid import UUID

import git
import redis.asyncio as redis
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from starlette.concurrency import run_in_threadpool

from app.api.deps import get_current_user, get_db, get_redis
from app.core.config import settings
from app.core.logging import get_logger
from app.middleware.rate_limit import enforce_rate_limit
from app.models.conversation import MessageRole
from app.models.repository import IndexStatus
from app.models.user import User
from app.rag.chain import run_rag_stream
from app.rag.summarizer import maybe_summarize
from app.rag.vector_store import indexed_chunks
from app.repositories.conversation_repository import ConversationRepository
from app.repositories.repository_repository import RepositoryRepository
from app.schemas.chat import AskRequest, ConversationOut
from app.services.cache_service import CacheService
from app.utils.source_reader import read_source_file

router = APIRouter(tags=["chat"])
logger = get_logger(__name__)


@router.get("/conversations/{conversation_id}", response_model=ConversationOut)
async def get_conversation(
    conversation_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    conv = await ConversationRepository(db).get_owned(conversation_id, current_user.id)
    if conv is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found")
    return conv


@router.post("/chat/ask", dependencies=[Depends(enforce_rate_limit)])
async def ask(
    payload: AskRequest,
    db: AsyncSession = Depends(get_db),
    redis_client: redis.Redis = Depends(get_redis),
    current_user: User = Depends(get_current_user),
):
    """
    Server-Sent Events streaming endpoint for all AI features (ask_codebase,
    explain_file, generate_docs, architecture_analyzer, bug_investigation,
    related_files). Each SSE frame is a small JSON envelope so the frontend
    can distinguish token chunks from the final "done" event carrying
    source references.

    Flow: rate limit -> auth -> ownership check -> cache lookup ->
    retrieve + stream from LLM -> persist assistant message -> cache write.
    """
    repo_dal = RepositoryRepository(db)
    repository = await repo_dal.get_owned(payload.repository_id, current_user.id)
    if repository is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Repository not found")

    exact_chunks = None
    if payload.selected_range:
        selection = payload.selected_range
        if repository.index_status != IndexStatus.COMPLETED or repository.commit_sha != selection.commit_sha:
            raise HTTPException(409, "Indexed commit changed; reopen the file")
        if selection.end_line < selection.start_line or selection.end_line - selection.start_line >= 200:
            raise HTTPException(422, "Select between 1 and 200 lines")
        def load_selection():
            if not next(indexed_chunks(str(repository.id), selection.commit_sha, selection.file_path), None):
                raise FileNotFoundError("File is not indexed")
            return read_source_file(str(repository.id), selection.commit_sha, selection.file_path)
        try:
            content = await run_in_threadpool(load_selection)
        except (OSError, ValueError, git.exc.GitError) as exc:
            raise HTTPException(409, "Indexed source unavailable; reopen or re-index the repository") from exc
        lines = content.replace("\r\n", "\n").replace("\r", "\n").split("\n")
        if selection.end_line > len(lines):
            raise HTTPException(422, "Selection exceeds file length")
        text = "\n".join(lines[selection.start_line - 1:selection.end_line])
        if len(text.encode("utf-8")) > 6000:
            raise HTTPException(422, "Selection too large; select a smaller block")
        exact_chunks = [{"file_path": selection.file_path, "start_line": selection.start_line,
                         "end_line": selection.end_line, "text": text, "commit_sha": selection.commit_sha}]

    conv_dal = ConversationRepository(db)
    if payload.conversation_id:
        conversation = await conv_dal.get_owned(payload.conversation_id, current_user.id)
        if conversation is None or conversation.repository_id != payload.repository_id:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found")
    else:
        conversation = await conv_dal.create(
            repository_id=payload.repository_id,
            user_id=current_user.id,
            title=payload.question[:80],
        )
        await db.commit()

    await conv_dal.add_message(
        conversation_id=conversation.id, role=MessageRole.USER, content=payload.question
    )
    await db.commit()

    cache = CacheService(redis_client)

    # Only cache the default Q&A mode; the other modes are less repetitive
    # and cheap to skip caching for.
    cacheable = payload.mode == "ask_codebase" and not payload.selected_range and not payload.file_paths and not payload.file_path and not payload.conversation_id
    if cacheable:
        cached = await cache.get(str(payload.repository_id), repository.commit_sha, payload.question)
        if cached:
            async def _cached_stream():
                yield f"data: {json.dumps({'type': 'token', 'content': cached['answer']})}\n\n"
                yield f"data: {json.dumps({'type': 'done', 'source_references': cached['source_references'], 'cached': True, 'conversation_id': str(conversation.id)})}\n\n"

            await conv_dal.add_message(
                conversation_id=conversation.id,
                role=MessageRole.ASSISTANT,
                content=cached["answer"],
                source_references=cached["source_references"],
            )
            await db.commit()
            return StreamingResponse(_cached_stream(), media_type="text/event-stream")

    history_rows = await conv_dal.recent_messages(conversation.id, settings.MAX_HISTORY_MESSAGES)
    total_count = await conv_dal.count_messages(conversation.id)

    token_stream, rag_result = await run_rag_stream(
        mode="ask_codebase" if exact_chunks else payload.mode,
        question=payload.question,
        repository_id=str(payload.repository_id),
        summary=None if payload.file_paths or exact_chunks else conversation.summary,
        history_rows=[] if payload.file_paths or exact_chunks else history_rows[:-1],  # exclude the message we just added
        file_path=payload.file_path,
        file_paths=payload.file_paths,
        exact_chunks=exact_chunks,
    )

    async def event_generator():
        full_answer_parts: list[str] = []
        try:
            async for token in token_stream:
                full_answer_parts.append(token)
                yield f"data: {json.dumps({'type': 'token', 'content': token})}\n\n"
        except Exception as exc:  # noqa: BLE001
            logger.error("stream_error", error=str(exc), conversation_id=str(conversation.id))
            yield f"data: {json.dumps({'type': 'error', 'message': 'Generation failed. Please retry.'})}\n\n"
            return

        full_answer = "".join(full_answer_parts)

        # Persist after streaming completes, even if the client disconnected
        # mid-stream -- we still want the answer saved for history/cache.
        await conv_dal.add_message(
            conversation_id=conversation.id,
            role=MessageRole.ASSISTANT,
            content=full_answer,
            source_references=rag_result.source_references,
        )

        if cacheable and rag_result.context_used:
            await cache.set(
                str(payload.repository_id),
                repository.commit_sha,
                payload.question,
                {"answer": full_answer, "source_references": rag_result.source_references},
            )

        summary = await maybe_summarize(
            conversation_id=str(conversation.id),
            total_message_count=total_count,
            older_messages=history_rows[: -settings.MAX_HISTORY_MESSAGES] if total_count > settings.MAX_HISTORY_MESSAGES else [],
            existing_summary=conversation.summary,
        )
        if summary:
            await conv_dal.update_summary(conversation.id, summary)

        await db.commit()

        yield f"data: {json.dumps({'type': 'done', 'source_references': rag_result.source_references, 'conversation_id': str(conversation.id), 'source_locations': [{'file_path': c['file_path'], 'start_line': c['start_line'], 'end_line': c['end_line'], 'commit_sha': c.get('commit_sha'), 'exact': bool(exact_chunks)} for c in rag_result.chunks]})}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
