import { useState } from "react";
import { Link } from "react-router-dom";
import { ScanLine, GitBranch, ArrowUpRight, Menu, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Architecture", href: "#architecture" },
];

export default function LandingNavbar() {
  const { user, loading } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5">
          <div className="rounded-lg border border-brand-500/20 bg-brand-500/10 p-2">
            <ScanLine size={21} className="text-brand-400" />
          </div>

          <span className="text-xl font-semibold tracking-tight">
            CodeLens
            <span className="text-brand-400"> AI</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-muted transition-colors hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Desktop actions */}
        <div className="hidden items-center gap-5 lg:flex">
          <a
            href="https://github.com/AartiBhati/CodeLens-AI"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View CodeLens AI on GitHub"
            className="text-muted transition-colors hover:text-white"
          >
            <GitBranch size={20} />
          </a>

          {!loading &&
            (user ? (
              <Link
                to="/dashboard"
                className="flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-700"
              >
                Open workspace
                <ArrowUpRight size={16} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="text-sm text-zinc-300 transition hover:text-white">
                  Sign in
                </Link>

                <Link
                  to="/register"
                  className="flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-700"
                >
                  Get started
                  <ArrowUpRight size={16} />
                </Link>
              </>
            ))}
        </div>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-lg p-2 text-zinc-300 hover:bg-elevated lg:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Mobile navigation */}
      {menuOpen && (
        <div
          id="mobile-navigation"
          className="space-y-4 border-t border-border bg-background px-6 py-5 lg:hidden"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="block text-sm text-muted hover:text-white"
            >
              {link.label}
            </a>
          ))}

          <a
            href="https://github.com/AartiBhati/CodeLens-AI"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-muted"
          >
            <GitBranch size={18} />
            GitHub
          </a>

          <div className="space-y-3 border-t border-border pt-4">
            {!loading &&
              (user ? (
                <Link
                  to="/dashboard"
                  className="block rounded-lg bg-brand-600 py-3 text-center text-sm font-medium text-white"
                >
                  Open workspace
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="block rounded-lg border border-border py-3 text-center text-sm"
                  >
                    Sign in
                  </Link>

                  <Link
                    to="/register"
                    className="block rounded-lg bg-brand-600 py-3 text-center text-sm font-medium text-white"
                  >
                    Get started
                  </Link>
                </>
              ))}
          </div>
        </div>
      )}
    </header>
  );
}
