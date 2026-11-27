import { Link, useNavigate } from "react-router-dom";
import { ScanLine, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
    } finally {
      navigate("/", { replace: true });
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/dashboard" className="flex items-center gap-2.5">
          <div className="rounded-lg bg-brand-500/10 p-2">
            <ScanLine className="h-5 w-5 text-brand-400" />
          </div>

          <span className="text-lg font-semibold tracking-tight">
            CodeLens <span className="text-brand-400">AI</span>
          </span>
        </Link>

        <div className="flex items-center gap-4">
          <Link to="/dashboard" className="hidden text-sm text-muted hover:text-white sm:block">
            Projects
          </Link>
          <span className="hidden text-sm text-muted md:block">{user?.email}</span>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-zinc-300 transition hover:bg-elevated"
          >
            <LogOut size={16} />
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
