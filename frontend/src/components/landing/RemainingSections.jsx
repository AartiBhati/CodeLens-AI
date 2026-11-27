import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { GitBranch, Search, Sparkles, ArrowRight, ScanLine } from "lucide-react";
const steps = [
  [
    GitBranch,
    "Connect a repository",
    "Create a project and provide a GitHub repository URL and branch.",
  ],
  [
    Search,
    "Index the code",
    "Background workers clone, chunk and embed source code for retrieval.",
  ],
  [Sparkles, "Ask anything", "Explore the indexed repository with natural-language questions."],
];
const layers = [
  ["React workspace", "FastAPI gateway"],
  ["Kafka queue", "Indexing worker"],
  ["Embeddings", "Qdrant vector search"],
  ["Retrieved context", "Language model · SSE"],
];
const stack = ["React", "FastAPI", "PostgreSQL", "Redis", "Kafka", "Qdrant", "Docker", "Jenkins"];
export default function RemainingSections() {
  const { user, loading } = useAuth();
  return (
    <>
      <section id="how-it-works" className="scroll-mt-24 mx-auto max-w-6xl px-6 py-24">
        <p className="eyebrow">THE WORKFLOW</p>
        <h2 className="section-title">From repository to insight.</h2>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {steps.map(([Icon, title, desc], i) => (
            <article key={title} className="panel p-7">
              <div className="flex justify-between">
                <Icon className="text-brand-400" />
                <span className="font-mono text-muted">0{i + 1}</span>
              </div>
              <h3 className="mt-8 text-xl font-semibold">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-muted">{desc}</p>
            </article>
          ))}
        </div>
      </section>
      <section
        id="architecture"
        className="scroll-mt-24 border-y border-border bg-surface/50 px-6 py-24"
      >
        <div className="mx-auto max-w-6xl">
          <p className="eyebrow">UNDER THE HOOD</p>
          <h2 className="section-title">Engineered for code intelligence.</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {layers.map(([a, b], i) => (
              <div key={a} className="panel p-6">
                <p className="mb-4 font-mono text-xs text-brand-400">
                  {["REQUEST", "INDEXING", "RETRIEVAL", "GENERATION"][i]}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <span>{a}</span>
                  <ArrowRight size={18} className="text-brand-400" />
                  <span>{b}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-5 text-sm text-muted">
            PostgreSQL stores application records; Redis supports caching, rate limiting and token
            revocation. Indexing and query processing are separate workflows.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            {stack.map((t) => (
              <span
                key={t}
                className="rounded-full border border-border bg-background px-4 py-2 font-mono text-sm text-zinc-300"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-6 py-24">
        <p className="eyebrow">BUILT FOR DEVELOPERS</p>
        <h2 className="section-title">Spend less time navigating.</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            ["Onboard faster", "Explore unfamiliar repositories and understand their structure."],
            ["Investigate bugs", "Find relevant code and investigate potential causes."],
            ["Document systems", "Explain files and generate draft technical documentation."],
          ].map(([t, d]) => (
            <article key={t} className="panel p-6">
              <h3 className="font-semibold text-lg">{t}</h3>
              <p className="mt-3 text-muted text-sm leading-6">{d}</p>
            </article>
          ))}
        </div>
        <div className="panel mt-16 bg-hero-glow p-10 text-center">
          <h2 className="text-3xl font-bold">Ready to explore your code?</h2>
          {!loading && (
            <Link
              className="primary-button mt-6 inline-flex"
              to={user ? "/dashboard" : "/register"}
            >
              {user ? "Open workspace" : "Get started"} <ArrowRight size={18} />
            </Link>
          )}
        </div>
      </section>
      <footer className="border-t border-border px-6 py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <ScanLine className="text-brand-400" /> CodeLens AI
          </Link>
          <div className="flex flex-wrap gap-5 text-sm text-muted">
            <a href="#features">Features</a>
            <a href="#architecture">Architecture</a>
            <a href="https://github.com/AartiBhati/CodeLens-AI" target="_blank" rel="noreferrer">
              Source code
            </a>
          </div>
          <p className="text-xs text-muted">AI-powered codebase intelligence</p>
        </div>
      </footer>
    </>
  );
}
