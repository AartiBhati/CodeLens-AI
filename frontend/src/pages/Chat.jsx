import ReactMarkdown from "react-markdown";
import { useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import FileExplorer from "../components/workspace/FileExplorer";
import { streamAsk } from "../api/client";

const MODES = [
  { value: "ask_codebase", label: "Ask Codebase" },
  { value: "explain_file", label: "Explain File" },
  { value: "generate_docs", label: "Generate Docs" },
  { value: "architecture_analyzer", label: "Architecture" },
  { value: "bug_investigation", label: "Bug Investigation" },
  { value: "related_files", label: "Related Files" },
];

export default function Chat() {
  const { repositoryId } = useParams();
  return <ChatWorkspace key={repositoryId} repositoryId={repositoryId} />;
}

function ChatWorkspace({ repositoryId }) {
  const [messages, setMessages] = useState([]); // { role, content, sources }
  const [input, setInput] = useState("");
  const [mode, setMode] = useState("ask_codebase");
  const [filePath, setFilePath] = useState("");
  const [conversationId, setConversationId] = useState(null);
  const [streaming, setStreaming] = useState(false);
  const scrollRef = useRef(null);
  const abortRef = useRef(null);
  const [selectedFiles, setSelectedFiles] = useState([]);

  const [selectedRange, setSelectedRange] = useState(null);
  const [location, setLocation] = useState(null);

  function scrollToBottom() {
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    });
  }

  async function handleSend(e) {
    e.preventDefault();
    if (!input.trim() || streaming) return;

    const question = input;
    setInput("");
    setMessages((prev) => [
      ...prev,
      { role: "user", content: question },
      { role: "assistant", content: "" },
    ]);
    setStreaming(true);
    scrollToBottom();

    const controller = new AbortController();
    abortRef.current = controller;
    let finished = false;
    try {
      await streamAsk({
        repositoryId,
        filePaths: selectedRange ? [selectedRange.file_path] : selectedFiles,
        selectedRange,
        signal: controller.signal,
        conversationId,
        question,
        mode,
        filePath: mode === "explain_file" || mode === "generate_docs" ? filePath : null,
        onToken: (token) => {
          setMessages((prev) => {
            const next = [...prev];
            next[next.length - 1] = {
              ...next[next.length - 1],
              content: next[next.length - 1].content + token,
            };
            return next;
          });
          scrollToBottom();
        },
        onDone: (event) => {
          finished = true;
          setConversationId(event.conversation_id);
          setMessages((prev) => {
            const next = [...prev];
            next[next.length - 1] = {
              ...next[next.length - 1],
              sources: event.source_locations?.length
                ? event.source_locations
                : event.source_references,
            };
            return next;
          });
          setStreaming(false);
        },
        onError: (msg) => {
          finished = true;
          setMessages((prev) => {
            const next = [...prev];
            next[next.length - 1] = { role: "assistant", content: `⚠️ ${msg}` };
            return next;
          });
          setStreaming(false);
        },
      });
      if (!finished) throw new Error("Response stream ended unexpectedly.");
    } catch {
      setMessages((prev) =>
        prev.map((m, i) =>
          i === prev.length - 1
            ? {
                ...m,
                content:
                  (m.content ? m.content + "\n\n" : "") +
                  (controller.signal.aborted
                    ? "Generation stopped."
                    : "Response interrupted. Please try again."),
              }
            : m
        )
      );
    } finally {
      setStreaming(false);
      scrollToBottom();
    }
  }

  return (
    <main className="mx-auto flex h-[calc(100dvh-73px)] max-w-[1600px] flex-col px-6 py-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/repositories/${repositoryId}`}
          className="text-sm text-muted hover:text-zinc-200"
        >
          ← Repository
        </Link>
        <button
          disabled={streaming}
          onClick={() => {
            setMessages([]);
            setConversationId(null);
          }}
          className="rounded-xl border border-border px-3 py-2 text-sm"
        >
          New chat
        </button>
        <select
          aria-label="Chat mode"
          disabled={streaming}
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          className="rounded-xl border border-border bg-surface px-3 py-1.5 text-sm text-zinc-200 focus:border-brand-500 focus:outline-none"
        >
          {MODES.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      {(mode === "explain_file" || mode === "generate_docs") && (
        <input
          placeholder="File path, e.g. app/services/auth_service.py"
          value={filePath}
          onChange={(e) => setFilePath(e.target.value)}
          className="mb-3 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-zinc-100 focus:border-brand-500 focus:outline-none"
        />
      )}

      <div className="flex min-h-0 flex-1 flex-col gap-3 lg:flex-row">
        <FileExplorer
          key={repositoryId}
          repositoryId={repositoryId}
          selected={selectedFiles}
          onChange={(files) => {
            setSelectedFiles(files);
            setSelectedRange(null);
          }}
          disabled={streaming}
          onSelectRange={setSelectedRange}
          location={location}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="mb-2 text-xs text-muted">
            {selectedRange
              ? `Context: ${selectedRange.file_path}:${selectedRange.start_line}–${selectedRange.end_line}`
              : selectedFiles.length
                ? `Context: ${selectedFiles.join(", ")}`
                : "Context: entire repository"}
            {selectedRange && (
              <button
                type="button"
                disabled={streaming}
                onClick={() => setSelectedRange(null)}
                className="ml-2 text-brand-400"
              >
                Clear lines
              </button>
            )}
          </div>
          <div
            ref={scrollRef}
            className="scrollbar-thin flex-1 space-y-4 overflow-y-auto rounded-2xl border border-border bg-surface p-4"
          >
            {messages.length === 0 && (
              <div className="mx-auto max-w-lg py-12 text-center">
                <h1 className="text-3xl font-bold">Explore your codebase</h1>
                <p className="mt-4 text-muted">Ask questions about the indexed repository.</p>
                <div className="mt-6 grid gap-3">
                  {[
                    "Explain the system architecture",
                    "How does authentication work?",
                    "What are the main components?",
                  ].map((q) => (
                    <button
                      key={q}
                      onClick={() => setInput(q)}
                      className="panel p-3 text-sm hover:border-brand-400"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`min-w-0 max-w-[90%] break-words rounded-2xl px-4 py-2 text-sm ${
                    m.role === "user" ? "bg-brand-600 text-white" : "bg-elevated text-zinc-100"
                  }`}
                >
                  {m.role === "assistant" ? (
                    <div className="markdown-answer">
                      <ReactMarkdown>{m.content || (streaming ? "Thinking…" : "")}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  )}
                  {m.sources?.length > 0 && (
                    <div className="mt-2 border-t border-border pt-2 text-xs text-muted">
                      <p className="mb-2 font-semibold text-brand-400">Source references</p>
                      {m.sources.map((source, j) => (
                        <button
                          type="button"
                          disabled={streaming}
                          onClick={() =>
                            setLocation(
                              typeof source === "string" ? { file_path: source } : { ...source }
                            )
                          }
                          key={j}
                          className="mb-1 block break-all text-left font-mono hover:text-brand-400"
                        >
                          {typeof source === "string"
                            ? source
                            : source.file_path
                              ? `${source.file_path}${source.start_line ? `:${source.start_line}` : ""}`
                              : JSON.stringify(source)}
                          {typeof source !== "string" && source.start_line && !source.exact
                            ? " (approx.)"
                            : ""}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} className="mt-4 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question about this codebase…"
              aria-label="Question"
              className="min-w-0 flex-1 rounded-xl border border-border bg-surface px-3 py-2 text-zinc-100 focus:border-brand-500 focus:outline-none"
            />
            {streaming && (
              <button
                type="button"
                onClick={() => abortRef.current?.abort()}
                className="panel px-3"
              >
                Stop
              </button>
            )}
            <button
              type="submit"
              disabled={streaming || !input.trim()}
              className="rounded-xl bg-brand-600 px-5 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50 transition"
            >
              {streaming ? "Thinking…" : "Send"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
