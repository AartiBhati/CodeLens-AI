import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import client from "../api/client";

export default function Dashboard() {
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);

  async function loadProjects() {
    setLoading(true);
    try {
      const res = await client.get("/projects");
      setProjects(res.data);
      setError("");
    } catch {
      setError("Could not load projects. Please retry.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProjects();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true);
    try {
      await client.post("/projects", { name, description });
      setName("");
      setDescription("");
      setShowForm(false);
      await loadProjects();
    } catch {
      setError("Could not create project.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-zinc-100">Projects</h1>
          <p className="text-sm text-muted">
            Connect a GitHub repository and start asking questions.
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 transition"
        >
          New project
        </button>
      </div>

      <div className="panel mb-6 p-5">
        <p className="text-sm text-muted">Total projects</p>
        <p className="mt-2 text-3xl font-bold">{projects.length}</p>
      </div>
      {error && (
        <div role="alert" className="mb-4 text-red-400">
          {error}{" "}
          <button onClick={loadProjects} className="underline">
            Retry
          </button>
        </div>
      )}
      <input
        aria-label="Search projects"
        placeholder="Search projects..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="field mb-6"
      />
      {showForm && (
        <form
          onSubmit={handleCreate}
          className="mb-8 rounded-2xl border border-border bg-surface p-5 space-y-3"
        >
          <input
            required
            placeholder="Project name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-zinc-100 focus:border-brand-500 focus:outline-none"
          />
          <textarea
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-zinc-100 focus:border-brand-500 focus:outline-none"
            rows={2}
          />
          <button
            type="submit"
            disabled={creating}
            className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50 transition"
          >
            {creating ? "Creating…" : "Create project"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-muted">Loading…</p>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center text-muted">
          No projects yet. Create one to connect your first repository.
        </div>
      ) : !projects.some((p) =>
          `${p.name} ${p.description ?? ""}`.toLowerCase().includes(search.toLowerCase())
        ) ? (
        <p className="panel p-6 text-muted">No matching projects.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects
            .filter((p) =>
              `${p.name} ${p.description ?? ""}`.toLowerCase().includes(search.toLowerCase())
            )
            .map((p) => (
              <Link
                key={p.id}
                to={`/projects/${p.id}`}
                className="rounded-2xl border border-border bg-surface p-5 hover:border-brand-600 transition"
              >
                <p className="mb-4 text-xs font-mono text-brand-400">PROJECT ↗</p>
                <h3 className="font-medium text-zinc-100">{p.name}</h3>
                {p.description && (
                  <p className="mt-1 text-sm text-muted line-clamp-2">{p.description}</p>
                )}
              </Link>
            ))}
        </div>
      )}
    </main>
  );
}
