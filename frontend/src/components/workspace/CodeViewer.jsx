import { useRef, useEffect, useState } from "react";
import Editor, { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor";
import { Copy, Check } from "lucide-react";

import EditorWorker from "monaco-editor/esm/vs/editor/editor.worker.js?worker";
import JsonWorker from "monaco-editor/esm/vs/language/json/json.worker.js?worker";
import CssWorker from "monaco-editor/esm/vs/language/css/css.worker.js?worker";
import HtmlWorker from "monaco-editor/esm/vs/language/html/html.worker.js?worker";
import TsWorker from "monaco-editor/esm/vs/language/typescript/ts.worker.js?worker";

self.MonacoEnvironment = {
  getWorker(_, label) {
    if (label === "json") {
      return new JsonWorker();
    }

    if (["css", "scss", "less"].includes(label)) {
      return new CssWorker();
    }

    if (["html", "handlebars", "razor"].includes(label)) {
      return new HtmlWorker();
    }

    if (["typescript", "javascript"].includes(label)) {
      return new TsWorker();
    }

    return new EditorWorker();
  },
};

loader.config({ monaco });

const LANGUAGES = {
  py: "python",
  js: "javascript",
  jsx: "javascript",
  ts: "typescript",
  tsx: "typescript",
  java: "java",
  cpp: "cpp",
  c: "c",
  h: "cpp",
  hpp: "cpp",
  cs: "csharp",
  go: "go",
  rs: "rust",
  rb: "ruby",
  php: "php",
  sql: "sql",
  json: "json",
  yaml: "yaml",
  yml: "yaml",
  md: "markdown",
  html: "html",
  css: "css",
  sh: "shell",
  kt: "kotlin",
  swift: "swift",
  scala: "scala",
};

export default function CodeViewer({ filePath, content = "", onSelectLines, targetLine }) {
  const editorRef = useRef(null);
  const callbackRef = useRef(onSelectLines);
  const selectionListener = useRef(null);
  const copyTimer = useRef(null);

  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  callbackRef.current = onSelectLines;

  const extension = filePath?.split(".").pop().toLowerCase();

  const language = LANGUAGES[extension] || "plaintext";

  function handleMount(editor) {
    editorRef.current = editor;

    selectionListener.current?.dispose();

    selectionListener.current = editor.onDidChangeCursorSelection(({ selection }) => {
      if (selection.isEmpty()) {
        callbackRef.current?.(null);
        return;
      }

      callbackRef.current?.({
        file_path: filePath,
        start_line: selection.startLineNumber,
        end_line: Math.max(
          selection.startLineNumber,
          selection.endLineNumber - (selection.endColumn === 1 ? 1 : 0)
        ),
      });
    });

    if (targetLine) {
      editor.revealLineInCenter(targetLine);
    }
  }

  useEffect(() => {
    if (targetLine && editorRef.current) {
      editorRef.current.revealLineInCenter(targetLine);
    }
  }, [targetLine]);

  useEffect(() => {
    return () => {
      selectionListener.current?.dispose();
      clearTimeout(copyTimer.current);
    };
  }, []);

  async function copyCode() {
    try {
      setCopyError("");

      const editor = editorRef.current;
      const selection = editor?.getSelection();

      const text =
        selection && !selection.isEmpty() ? editor.getModel().getValueInRange(selection) : content;

      await navigator.clipboard.writeText(text);

      setCopied(true);
      clearTimeout(copyTimer.current);

      copyTimer.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopyError("Unable to copy code");
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-background">
      <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-3">
        <div className="min-w-0">
          <p className="truncate font-mono text-xs text-zinc-200">{filePath}</p>

          <p className="mt-1 text-xs text-muted">
            {language} · {content.split("\n").length} lines
          </p>
        </div>

        <button
          type="button"
          onClick={copyCode}
          className="rounded-lg p-2 text-muted hover:bg-elevated hover:text-white"
          title="Copy selected code or entire file"
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
        </button>
      </div>

      {copyError && <p className="px-4 py-2 text-xs text-red-400">{copyError}</p>}

      <Editor
        path={filePath}
        height="420px"
        language={language}
        value={content}
        theme="vs-dark"
        onMount={handleMount}
        options={{
          readOnly: true,
          domReadOnly: true,
          minimap: { enabled: false },
          lineNumbers: "on",
          automaticLayout: true,
          fontSize: 13,
          fontFamily: "JetBrains Mono",
          scrollBeyondLastLine: false,
          wordWrap: "off",
          folding: true,
          contextmenu: true,
          renderLineHighlight: "all",
          padding: {
            top: 12,
            bottom: 12,
          },
        }}
      />
    </div>
  );
}
