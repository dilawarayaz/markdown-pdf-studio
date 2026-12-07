"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { extractHeadings, getStats, renderMarkdown } from "@/lib/markdown";
import { SAMPLE_DOCS, WELCOME_MARKDOWN } from "@/lib/samples";
import { buildStandaloneHtml, type ThemeId } from "@/lib/exportHtml";

const THEMES: { id: ThemeId; label: string; hint: string }[] = [
  { id: "clean", label: "Clean", hint: "Modern & minimal" },
  { id: "academic", label: "Academic", hint: "Serif, formal" },
  { id: "resume", label: "Resume", hint: "Compact & sharp" },
  { id: "blog", label: "Blog", hint: "Warm & readable" },
  { id: "dark", label: "Dark", hint: "Slate & amber" },
];

const STORAGE_KEY = "markflow-doc-v1";

const FORMAT_SNIPPETS: { label: string; before: string; after: string; placeholder: string }[] = [
  { label: "H1", before: "# ", after: "", placeholder: "Heading" },
  { label: "H2", before: "## ", after: "", placeholder: "Heading" },
  { label: "B", before: "**", after: "**", placeholder: "bold text" },
  { label: "I", before: "*", after: "*", placeholder: "italic text" },
  { label: "• List", before: "- ", after: "", placeholder: "List item" },
  { label: "1. List", before: "1. ", after: "", placeholder: "List item" },
  { label: "Link", before: "[", after: "](https://example.com)", placeholder: "link text" },
  { label: "Code", before: "```\n", after: "\n```", placeholder: "code here" },
  { label: "Quote", before: "> ", after: "", placeholder: "Quote" },
  { label: "Table", before: "| Column A | Column B |\n| --- | --- |\n| ", after: " | Value |", placeholder: "Value" },
];

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function Home() {
  const [md, setMd] = useState(WELCOME_MARKDOWN);
  const [theme, setTheme] = useState<ThemeId>("clean");
  const [showToc, setShowToc] = useState(true);
  const [copied, setCopied] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Restore last session.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { md?: string; theme?: ThemeId; showToc?: boolean };
        if (typeof saved.md === "string" && saved.md.length > 0) setMd(saved.md);
        if (saved.theme && THEMES.some((t) => t.id === saved.theme)) setTheme(saved.theme);
        if (typeof saved.showToc === "boolean") setShowToc(saved.showToc);
      }
    } catch {
      // Corrupt save — ignore and start fresh.
    }
    setLoaded(true);
  }, []);

  // Autosave.
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ md, theme, showToc }));
    } catch {
      // Storage full or unavailable — the tool still works.
    }
  }, [md, theme, showToc, loaded]);

  const html = useMemo(() => renderMarkdown(md), [md]);
  const headings = useMemo(() => extractHeadings(md), [md]);
  const stats = useMemo(() => getStats(md), [md]);

  const insertSnippet = (before: string, after: string, placeholder: string) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart ?? md.length;
    const end = ta.selectionEnd ?? md.length;
    const selected = md.slice(start, end) || placeholder;
    const next = md.slice(0, start) + before + selected + after + md.slice(end);
    setMd(next);
    requestAnimationFrame(() => {
      ta.focus();
      const pos = start + before.length + selected.length + after.length;
      ta.setSelectionRange(pos, pos);
    });
  };

  const copyHtml = async () => {
    try {
      await navigator.clipboard.writeText(html);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked — user can still download the HTML file.
    }
  };

  const clearDoc = () => {
    if (md.trim().length > 0 && !window.confirm("Clear the whole document? Your autosaved copy will be replaced.")) return;
    setMd("");
    textareaRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      {/* Header */}
      <header className="no-print border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-xl font-black text-white">
              M
            </div>
            <div>
              <h1 className="text-xl font-extrabold leading-tight tracking-tight">
                MarkFlow <span className="text-indigo-600">— Markdown to PDF</span>
              </h1>
              <p className="text-xs text-slate-500">
                Write Markdown, preview it beautifully, export a print-perfect PDF. Free, no sign-up, 100% client-side.
              </p>
            </div>
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <button
              onClick={() => downloadFile("document.md", md, "text/markdown")}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              ↓ .md
            </button>
            <button
              onClick={() => downloadFile("document.html", buildStandaloneHtml(md, theme), "text/html")}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              ↓ .html
            </button>
            <button
              onClick={copyHtml}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              {copied ? "✓ HTML copied" : "Copy HTML"}
            </button>
            <button
              onClick={() => window.print()}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white shadow hover:bg-indigo-700"
            >
              ⬇ Export PDF
            </button>
          </div>
        </div>
      </header>

      {/* Controls */}
      <div className="no-print border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-400">Samples</span>
            {SAMPLE_DOCS.map((s) => (
              <button
                key={s.id}
                onClick={() => setMd(s.markdown)}
                className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-400">Theme</span>
            {THEMES.map((t) => (
              <button
                key={t.id}
                title={t.hint}
                onClick={() => setTheme(t.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  theme === t.id
                    ? "bg-slate-900 text-white"
                    : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={showToc}
              onChange={(e) => setShowToc(e.target.checked)}
              className="h-4 w-4 accent-indigo-600"
            />
            Table of contents
          </label>
          <button
            onClick={clearDoc}
            className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-100"
          >
            Clear
          </button>
          <div className="ml-auto flex flex-wrap gap-3 text-xs text-slate-500">
            <span><b className="text-slate-800">{stats.words}</b> words</span>
            <span><b className="text-slate-800">{stats.characters}</b> chars</span>
            <span><b className="text-slate-800">{stats.headings}</b> headings</span>
            <span>~<b className="text-slate-800">{stats.readingMinutes}</b> min read</span>
          </div>
        </div>
      </div>

      {/* Editor + Preview */}
      <main className="mx-auto grid max-w-[1500px] gap-4 px-4 py-4 sm:px-6 lg:grid-cols-2">
        {/* Editor */}
        <section className="no-print flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 px-3 py-2">
            <span className="mr-1 text-xs font-bold uppercase tracking-wide text-slate-400">Markdown</span>
            {FORMAT_SNIPPETS.map((s) => (
              <button
                key={s.label}
                title={`Insert ${s.label}`}
                onClick={() => insertSnippet(s.before, s.after, s.placeholder)}
                className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                {s.label}
              </button>
            ))}
          </div>
          <textarea
            ref={textareaRef}
            value={md}
            onChange={(e) => setMd(e.target.value)}
            spellCheck={false}
            placeholder="Write your Markdown here…"
            className="min-h-[520px] w-full flex-1 resize-y rounded-b-xl p-4 font-mono text-sm leading-relaxed text-slate-800 outline-none placeholder:text-slate-400 lg:min-h-[calc(100vh-260px)]"
          />
          <p className="border-t border-slate-100 px-4 py-2 text-[11px] text-slate-400">
            Autosaved in your browser — nothing is uploaded anywhere. Headings, lists, tables, code blocks, quotes and links all supported.
          </p>
        </section>

        {/* Preview */}
        <section className="flex flex-col">
          <div className="no-print mb-2 flex items-center justify-between px-1">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-400">
              Preview — {THEMES.find((t) => t.id === theme)?.label} theme
            </span>
            <span className="text-xs text-slate-400">This is exactly how the PDF will look</span>
          </div>
          <div id="print-area" className={`doc theme-${theme} overflow-hidden rounded-xl shadow-sm`}>
            {showToc && headings.length > 1 && (
              <nav className="doc-toc">
                <p className="doc-toc-title">Contents</p>
                <ul>
                  {headings.map((h) => (
                    <li key={h.id + h.text} style={{ paddingLeft: `${(h.level - 1) * 14}px` }}>
                      <a href={`#${h.id}`}>{h.text}</a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            <div dangerouslySetInnerHTML={{ __html: html }} />
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="no-print border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-[1500px] gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6">
          <div>
            <h3 className="font-bold">How to export a PDF</h3>
            <p className="mt-1 text-sm text-slate-500">
              Click <b>Export PDF</b>, then choose “Save as PDF” in your browser’s print dialog. Page breaks, margins and the theme all carry over.
            </p>
          </div>
          <div>
            <h3 className="font-bold">What MarkFlow supports</h3>
            <p className="mt-1 text-sm text-slate-500">
              Headings, bold &amp; italic, code blocks, lists (nested), tables, blockquotes, links, images, strikethrough and horizontal rules.
            </p>
          </div>
          <div>
            <h3 className="font-bold">Private by design</h3>
            <p className="mt-1 text-sm text-slate-500">
              Everything runs in your browser. Your document is saved only in localStorage on your own device — no account, no server, no tracking.
            </p>
          </div>
        </div>
        <p className="border-t border-slate-100 py-3 text-center text-xs text-slate-400">
          MarkFlow — built with Next.js, React, TypeScript &amp; Tailwind CSS.
        </p>
      </footer>
    </div>
  );
}
