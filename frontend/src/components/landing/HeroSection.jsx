import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Sparkles, GitBranch, CheckCircle2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";

const highlights = ["Semantic search", "Context-aware answers", "Source references"];

export default function HeroSection() {
  const { user, loading } = useAuth();
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative isolate overflow-hidden px-6 pb-20 pt-24 md:pt-32">
      {/* Background effects */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-hero-glow" />

      <div
        aria-hidden="true"
        className="grid-background pointer-events-none absolute inset-0 -z-10 opacity-50"
        style={{
          maskImage: "linear-gradient(to bottom, black, transparent 90%)",
        }}
      />

      <div className="mx-auto max-w-5xl text-center">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-2 text-xs font-medium text-brand-300 sm:text-sm">
            <Sparkles size={16} />
            AI-powered codebase intelligence
          </div>
        </motion.div>

        <motion.h1
          initial={reduceMotion ? false : { opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: reduceMotion ? 0 : 0.1 }}
          className="text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl lg:text-7xl"
        >
          Stop searching through code.
          <span className="text-gradient mt-2 block">Start understanding it.</span>
        </motion.h1>

        <motion.p
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: reduceMotion ? 0 : 0.2 }}
          className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-muted md:text-lg"
        >
          Connect your GitHub repositories, ask questions in natural language, and understand
          complex codebases with context-aware AI.
        </motion.p>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: reduceMotion ? 0 : 0.3 }}
          className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          {!loading && (
            <Link
              to={user ? "/dashboard" : "/register"}
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-brand-600 px-7 py-3.5 font-semibold text-white shadow-glow transition hover:bg-brand-500 sm:w-auto"
            >
              {user ? "Open workspace" : "Start exploring"}

              <ArrowRight size={19} className="transition-transform group-hover:translate-x-1" />
            </Link>
          )}

          <a
            href="https://github.com/AartiBhati/CodeLens-AI"
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-border bg-surface px-7 py-3.5 font-medium text-zinc-300 transition hover:border-zinc-600 hover:text-white sm:w-auto"
          >
            <GitBranch size={19} />
            View source
          </a>
        </motion.div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: reduceMotion ? 0 : 0.4 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3"
        >
          {highlights.map((highlight) => (
            <div key={highlight} className="flex items-center gap-2 text-sm text-muted">
              <CheckCircle2 size={16} className="text-brand-400" />
              {highlight}
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
