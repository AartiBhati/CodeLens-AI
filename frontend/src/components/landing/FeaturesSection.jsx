import { motion } from "framer-motion";
import { BrainCircuit, Search, Zap, FileCode, ShieldCheck, Activity, Sparkles } from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "Asynchronous indexing",
    description:
      "Index repositories in the background with Kafka-powered workers, without blocking your workflow.",
    technology: "Kafka · Background workers",
  },
  {
    icon: FileCode,
    title: "Source references",
    description:
      "Understand where answers come from with references to relevant files and source code.",
    technology: "Metadata · Code retrieval",
  },
  {
    icon: ShieldCheck,
    title: "Authenticated access",
    description:
      "Access your workspace through JWT authentication and repository ownership validation.",
    technology: "JWT · FastAPI",
  },
];

const cardClass =
  "group relative overflow-hidden rounded-2xl border border-border bg-surface p-6 transition-colors duration-300 hover:border-brand-500/40";

export default function FeaturesSection() {
  return (
    <section id="features" className="scroll-mt-24 px-6 py-24">
      <div className="mx-auto max-w-6xl">
        {/* Section heading */}
        <div className="mb-14 text-center">
          <p className="mb-4 text-xs font-semibold tracking-[0.2em] text-brand-400">
            POWERFUL CAPABILITIES
          </p>

          <h2 className="text-3xl font-bold tracking-tight md:text-5xl">
            Everything you need to
            <span className="text-gradient mt-2 block">understand code.</span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl leading-relaxed text-muted">
            Built for developers. Engineered to help you navigate and understand complex codebases.
          </p>
        </div>

        {/* Bento grid */}
        <div className="grid gap-4 md:grid-cols-3">
          {/* Main AI feature */}
          <motion.div whileHover={{ y: -4 }} className={`${cardClass} md:col-span-2`}>
            <div className="pointer-events-none absolute right-0 top-0 h-48 w-48 rounded-full bg-brand-500/10 blur-3xl" />

            <BrainCircuit size={32} className="mb-5 text-brand-400" />

            <h3 className="text-xl font-semibold">Intelligent codebase conversations</h3>

            <p className="mt-3 max-w-lg text-sm leading-6 text-muted">
              Ask questions in natural language and receive context-aware answers grounded in
              retrieved repository code.
            </p>

            {/* Conversation illustration */}
            <div className="mt-6 space-y-4 rounded-xl border border-border bg-background p-5">
              <div>
                <p className="mb-2 text-xs font-medium text-brand-400">YOU</p>
                <p className="text-sm text-zinc-200">Where is authentication handled?</p>
              </div>

              <div className="border-t border-border pt-4">
                <div className="mb-2 flex items-center gap-2 text-xs font-medium text-accent">
                  <Sparkles size={14} />
                  CODELENS AI
                </div>

                <p className="text-sm leading-6 text-zinc-400">
                  Authentication is handled through JWT validation and FastAPI dependencies.
                  Protected endpoints also verify repository ownership.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Semantic search */}
          <motion.div whileHover={{ y: -4 }} className={cardClass}>
            <Search size={32} className="mb-5 text-accent" />

            <h3 className="text-xl font-semibold">Semantic search</h3>

            <p className="mt-3 text-sm leading-6 text-muted">
              Find relevant code through vector similarity, even when your question doesn&apos;t
              contain exact function names.
            </p>

            {/* Vector search illustration */}
            <svg viewBox="0 0 240 160" className="mt-5 w-full" aria-hidden="true">
              <circle
                cx="145"
                cy="80"
                r="55"
                fill="#8b5cf610"
                stroke="#8b5cf6"
                strokeDasharray="5 5"
              />

              {[
                [25, 30],
                [45, 65],
                [35, 125],
                [80, 35],
                [85, 140],
                [130, 40],
                [180, 55],
                [165, 110],
                [205, 135],
                [220, 25],
              ].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="4" fill="#71717a" />
              ))}

              {[
                [130, 40],
                [180, 55],
                [165, 110],
              ].map(([x, y], i) => (
                <g key={i}>
                  <line x1="145" y1="80" x2={x} y2={y} stroke="#8b5cf6" strokeWidth="1.5" />

                  <circle cx={x} cy={y} r="5" fill="#a78bfa" />
                </g>
              ))}

              <circle cx="145" cy="80" r="7" fill="#22d3ee" />
            </svg>

            <p className="text-center font-mono text-xs text-muted">Vector similarity · Qdrant</p>
          </motion.div>

          {/* Reusable feature cards */}
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <motion.div key={feature.title} whileHover={{ y: -4 }} className={cardClass}>
                <div className="mb-5 inline-flex rounded-xl border border-brand-500/20 bg-brand-500/10 p-3">
                  <Icon size={24} className="text-brand-400" />
                </div>

                <h3 className="text-lg font-semibold">{feature.title}</h3>

                <p className="mt-3 text-sm leading-6 text-muted">{feature.description}</p>

                <p className="mt-6 font-mono text-xs text-brand-400">{feature.technology}</p>
              </motion.div>
            );
          })}

          {/* Streaming feature */}
          <motion.div whileHover={{ y: -4 }} className={`${cardClass} md:col-span-3`}>
            <div className="grid items-center gap-8 md:grid-cols-2">
              <div>
                <Activity size={32} className="mb-5 text-accent" />

                <h3 className="text-xl font-semibold">Real-time response streaming</h3>

                <p className="mt-3 text-sm leading-6 text-muted">
                  Receive AI-generated answers progressively through Server-Sent Events instead of
                  waiting for the entire response.
                </p>

                <p className="mt-5 font-mono text-xs text-accent">SSE · Streaming responses</p>
              </div>

              <div className="rounded-xl border border-border bg-background p-5">
                <div className="mb-4 flex items-center gap-2 text-xs text-brand-400">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-brand-400 motion-reduce:animate-none" />
                  Generating response...
                </div>

                <p className="font-mono text-sm leading-7 text-zinc-300">
                  The repository indexing pipeline begins with a Kafka message consumed by a
                  background worker.
                  <span className="animate-pulse text-brand-400 motion-reduce:animate-none">▍</span>
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
