import { useEffect, useState, useRef, useCallback } from "react";
import CodeViewer from "./CodeViewer";
import client from "../../api/client";
function Tree({ paths, prefix = "", selected, toggle, openFile, disabled }) {
  const folders = new Map(),
    files = [];
  for (const path of paths) {
    const rest = path.slice(prefix.length);
    const slash = rest.indexOf("/");
    if (slash < 0) files.push(path);
    else {
      const name = rest.slice(0, slash);
      if (!folders.has(name)) folders.set(name, []);
      folders.get(name).push(path);
    }
  }
  return (
    <div className="pl-2">
      {[...folders].map(([name, items]) => (
        <details key={name}>
          <summary className="cursor-pointer py-1 text-brand-400">{name}/</summary>
          <Tree
            paths={items}
            prefix={prefix + name + "/"}
            {...{ selected, toggle, openFile, disabled }}
          />
        </details>
      ))}
      {files.map((path) => (
        <div key={path} className="flex items-center gap-2 py-1">
          <input
            type="checkbox"
            aria-label={`Select ${path}`}
            checked={selected.includes(path)}
            disabled={disabled}
            onChange={() => toggle(path)}
          />
          <button
            type="button"
            className="truncate text-left hover:text-brand-400"
            title={path}
            onClick={() => openFile(path)}
          >
            {path.split("/").pop()}
          </button>
        </div>
      ))}
    </div>
  );
}
export default function FileExplorer({
  repositoryId,
  selected,
  onChange,
  disabled,
  onSelectRange,
  location,
}) {
  const [paths, setPaths] = useState([]),
    [error, setError] = useState(""),
    [file, setFile] = useState(null),
    [search, setSearch] = useState(""),
    [loading, setLoading] = useState(true);
  const requestId = useRef(0);
  const [targetLine, setTargetLine] = useState(null);
  useEffect(() => {
    let active = true;
    client
      .get(`/repositories/${repositoryId}/tree`)
      .then((r) => {
        if (active) setPaths(r.data.files);
      })
      .catch((e) => {
        if (active) setError(e.response?.data?.detail || "Could not load files");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [repositoryId]);
  function toggle(path) {
    onChange(
      selected.includes(path)
        ? selected.filter((p) => p !== path)
        : selected.length < 20
          ? [...selected, path]
          : selected
    );
  }
  const openFile = useCallback(
    async (path, line = null, commit = null) => {
      const id = ++requestId.current;
      setError("");
      setFile(null);
      onSelectRange(null);
      setTargetLine(line);
      try {
        const r = await client.get(`/repositories/${repositoryId}/file`, { params: { path } });
        if (id !== requestId.current) return;
        if (commit && r.data.commit_sha !== commit) {
          setError("Citation belongs to an older commit");
          return;
        }
        setFile(r.data);
      } catch (e) {
        if (id === requestId.current) setError(e.response?.data?.detail || "Could not load file");
      }
    },
    [repositoryId, onSelectRange]
  );
  useEffect(() => {
    if (location) openFile(location.file_path, location.start_line, location.commit_sha);
  }, [location, openFile]);
  return (
    <aside className="panel flex max-h-[45vh] flex-col gap-2 overflow-auto p-3 text-sm lg:max-h-none lg:w-[46%] lg:shrink-0">
      <h2 className="font-semibold">Repository explorer</h2>
      <p className="text-xs text-muted">
        Select up to 20 indexed files. Click a filename to preview.
      </p>
      <input
        className="field"
        placeholder="Filter files"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {loading && <p>Loading files…</p>}
      {error && <p className="text-red-400">{error}</p>}
      <Tree
        paths={paths.filter((p) => p.toLowerCase().includes(search.toLowerCase()))}
        {...{ selected, toggle, openFile, disabled }}
      />
      <button type="button" disabled={disabled} onClick={() => onChange([])} className="panel p-2">
        Clear selection ({selected.length})
      </button>
      {file?.exact_source ? (
        <section className="min-w-0">
          <CodeViewer
            key={`${repositoryId}:${file.commit_sha}:${file.path}`}
            filePath={file.path}
            content={file.content}
            targetLine={targetLine}
            onSelectLines={(range) => {
              if (!disabled)
                onSelectRange(range ? { ...range, commit_sha: file.commit_sha } : null);
            }}
          />
          <p className="text-xs text-muted">Select code to ask about its lines.</p>
        </section>
      ) : (
        file && (
          <section className="border-t border-border pt-2">
            <div className="break-all font-semibold">{file.path}</div>
            <p className="text-xs text-muted">Indexed excerpts; line ranges may be approximate.</p>
            <button
              type="button"
              onClick={() =>
                navigator.clipboard.writeText(file.chunks.map((c) => c.text).join("\n\n"))
              }
            >
              Copy excerpts
            </button>
            {file.chunks.map((c, i) => (
              <div key={i} className="mt-2">
                <p className="text-xs text-brand-400">
                  Lines {c.start_line}–{c.end_line}
                </p>
                <pre className="overflow-auto whitespace-pre font-mono text-xs">{c.text}</pre>
              </div>
            ))}
          </section>
        )
      )}
    </aside>
  );
}
