import re
from pathlib import Path, PurePosixPath

import git
from gitdb.exc import BadName, BadObject

from app.core.config import settings
from app.utils.github_parser import (
    ALLOWED_SUFFIXES,
    MAX_FILE_SIZE_BYTES,
)
from app.utils.language_detect import is_ignored_path


def read_source_file(
    repository_id: str,
    commit_sha: str,
    file_path: str,
) -> str:

    path = PurePosixPath(file_path)

    if (
        path.is_absolute()
        or ".." in path.parts
        or "\\" in file_path
        or is_ignored_path(Path(file_path))
        or path.suffix.lower() not in ALLOWED_SUFFIXES
    ):
        raise ValueError("Invalid source file path")

    if not re.fullmatch(r"[0-9a-f]{40}", commit_sha):
        raise ValueError("Invalid commit SHA")

    repo_path = (
        Path(settings.GITHUB_CLONE_DIR)
        / repository_id
    )

    if not repo_path.is_dir():
        raise FileNotFoundError(
            "Repository snapshot unavailable. Re-index the repository."
        )

    repo = git.Repo(repo_path)
    try:
        commit = repo.commit(commit_sha)
    except (BadName, BadObject, ValueError) as exc:
        raise FileNotFoundError(
            "Indexed commit unavailable. Re-index the repository."
        ) from exc

    try:
        blob = commit.tree / path.as_posix()
    except KeyError as exc:
        raise FileNotFoundError(
            "File not found in indexed commit"
        ) from exc

    if blob.type != "blob" or blob.mode == 0o120000:
        raise ValueError("Not a supported source file")

    if blob.size > MAX_FILE_SIZE_BYTES:
        raise ValueError("File exceeds maximum size")

    return blob.data_stream.read().decode(
        "utf-8", errors="replace"
    )
