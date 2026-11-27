import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GitBranch, Folder, FileCode, Sparkles, ArrowUpRight, Lock } from "lucide-react";

const examples = [
  {
    question: "How does repository indexing work?",
    answer:
      "Repository indexing is performed asynchronously using Kafka. A background worker clones the repository, chunks the source code, generates embeddings and stores them in Qdrant.",
    source: "Indexing worker",
    technologies: "Kafka · Qdrant · Embeddings",
  },
  {
    question: "How is authentication handled?",
    answer:
      "FastAPI authenticates users using JWT access tokens. Protected endpoints validate the token and verify repository ownership before allowing access.",
    source: "Authentication dependencies",
    technologies: "FastAPI · JWT · PostgreSQL",
  },
  {
    question: "How are AI answers generated?",
    answer:
      "The question is converted into an embedding. Relevant code chunks are retrieved from Qdrant, reranked and passed to the language model as context. The answer is streamed back using Server-Sent Events.",
    source: "Retrieval pipeline",
    technologies: "RAG · Qdrant · SSE",
  },
];

const folders = ["backend", "frontend", "worker"];
const files = ["docker-compose.yml", "README.md"];

export default function ProductPreview() {
  const [active, setActive] = useState(0);
  const example = examples[active];

  return (
    <section className="relative px-4 pb-24 sm:px-6">
      <div className="relative mx-auto max-w-6xl">
        {/* Background glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-6 rounded-3xl bg-brand-500/10 blur-3xl"
        />

        {/* Application window */}
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-surface shadow-2xl">
          {/* Window title bar */}
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div className="flex gap-2">
              <span className="h-3 w-3 rounded-full bg-red-500" />
              <span className="h-3 w-3 rounded-full bg-yellow-500" />
              <span className="h-3 w-3 rounded-full bg-green-500" />
            </div>

            <div className="flex items-center gap-2 text-xs text-muted">
              <Lock size={12} />
              CodeLens AI — Interactive demo
            </div>

            <div className="hidden w-14 sm:block" />
          </div>

          <div className="grid min-h-[460px] md:grid-cols-[240px_1fr]">
            {/* Repository sidebar */}
            <aside className="hidden border-r border-border bg-surface p-5 md:block">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <GitBranch size={18} className="text-brand-400" />
                CodeLens-AI
              </div>

              <div className="mt-3 flex items-center gap-2 text-xs text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Indexed
              </div>

              <div className="my-6 border-t border-border" />

              <p className="mb-4 text-xs font-medium tracking-widest text-muted">EXPLORER</p>

              <div className="space-y-4">
                {folders.map((folder) => (
                  <div
                    key={folder}
                    className="flex items-center gap-3 font-mono text-xs text-zinc-300"
                  >
                    <Folder size={16} className="text-brand-400" />
                    {folder}
                  </div>
                ))}

                {files.map((file) => (
                  <div
                    key={file}
                    className="flex items-center gap-3 font-mono text-xs text-zinc-400"
                  >
                    <FileCode size={16} />
                    {file}
                  </div>
                ))}
              </div>
            </aside>

            {/* AI conversation */}
            <div className="flex flex-col bg-background p-5 sm:p-8">
              <div className="flex items-center justify-between border-b border-border pb-5">
                <div className="flex items-center gap-2 font-semibold">
                  <Sparkles size={20} className="text-brand-400" />
                  AI Assistant
                </div>

                <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">
                  Demo
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex-1 space-y-6 py-6"
                >
                  {/* User question */}
                  <div className="ml-auto max-w-[90%] rounded-xl border border-border bg-elevated px-5 py-4 text-sm">
                    {example.question}
                  </div>

                  {/* Assistant answer */}
                  <div className="flex items-start gap-3">
                    <div className="shrink-0 rounded-lg bg-brand-500/10 p-2">
                      <Sparkles size={18} className="text-brand-400" />
                    </div>

                    <div className="space-y-4">
                      <p className="text-sm leading-7 text-zinc-300">{example.answer}</p>

                      <div className="rounded-lg border border-border bg-surface p-3">
                        <div className="flex items-center gap-2 text-xs text-brand-300">
                          <FileCode size={15} />
                          {example.source}
                        </div>

                        <p className="mt-2 font-mono text-xs text-muted">{example.technologies}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Example questions */}
              <div className="border-t border-border pt-5">
                <p className="mb-3 text-xs font-medium tracking-wider text-muted">TRY AN EXAMPLE</p>

                <div className="flex flex-wrap gap-2">
                  {examples.map((item, index) => (
                    <button
                      key={item.question}
                      type="button"
                      onClick={() => setActive(index)}
                      aria-pressed={active === index}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs transition ${
                        active === index
                          ? "border-brand-500/50 bg-brand-500/10 text-brand-300"
                          : "border-border bg-surface text-muted hover:border-brand-500/40 hover:text-white"
                      }`}
                    >
                      {item.question}
                      <ArrowUpRight size={13} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-muted">
          Interactive product demonstration · Illustrative responses
        </p>
      </div>
    </section>
  );
}
