import { renderMarkdown } from "./markdown";

export type ThemeId = "clean" | "academic" | "resume" | "blog" | "dark";

// Compact standalone styles per theme, so a downloaded .html file looks
// exactly like the preview — no external CSS needed.
const THEME_CSS: Record<ThemeId, string> = {
  clean: `
    body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1e293b;line-height:1.7;max-width:760px;margin:40px auto;padding:0 24px}
    h1{font-size:2em;border-bottom:3px solid #4f46e5;padding-bottom:.3em}
    h2{font-size:1.5em;color:#4338ca;border-bottom:1px solid #e2e8f0;padding-bottom:.2em}
    h3{font-size:1.2em} a{color:#4f46e5} code{background:#eef2ff;color:#4338ca;padding:.1em .35em;border-radius:4px}
    pre{background:#0f172a;color:#e2e8f0;padding:16px;border-radius:8px;overflow:auto}
    pre code{background:none;color:inherit;padding:0}
    blockquote{border-left:4px solid #4f46e5;background:#eef2ff;margin:1em 0;padding:.6em 1em;color:#334155}
    table{border-collapse:collapse;width:100%} th,td{border:1px solid #cbd5e1;padding:8px 12px;text-align:left}
    th{background:#eef2ff} hr{border:none;border-top:2px solid #e2e8f0;margin:2em 0} img{max-width:100%;border-radius:8px}`,
  academic: `
    body{font-family:Georgia,'Times New Roman',serif;color:#111827;line-height:1.8;max-width:680px;margin:48px auto;padding:0 24px}
    h1{font-size:1.9em;text-align:center;border-bottom:2px solid #111827;padding-bottom:.4em}
    h2{font-size:1.4em;border-bottom:1px solid #d1d5db;padding-bottom:.2em}
    h3{font-size:1.15em;font-style:italic} a{color:#1d4ed8} code{font-family:ui-monospace,Menlo,monospace;background:#f3f4f6;padding:.1em .3em;border-radius:3px;font-size:.9em}
    pre{background:#f9fafb;border:1px solid #e5e7eb;padding:16px;border-radius:4px;overflow:auto}
    pre code{background:none;padding:0}
    blockquote{border-left:3px solid #9ca3af;margin:1em 0;padding:.4em 1em;font-style:italic;color:#4b5563}
    table{border-collapse:collapse;width:100%} th,td{border:1px solid #d1d5db;padding:8px 12px;text-align:left}
    th{background:#f3f4f6} hr{border:none;border-top:1px solid #9ca3af;margin:2em 0} img{max-width:100%}`,
  resume: `
    body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;line-height:1.55;max-width:720px;margin:32px auto;padding:0 24px}
    h1{font-size:1.8em;margin-bottom:0;text-transform:uppercase;letter-spacing:.02em}
    h1+p{color:#475569} h2{font-size:1.05em;text-transform:uppercase;letter-spacing:.08em;color:#0f172a;border-bottom:2px solid #0f172a;padding-bottom:.2em;margin-top:1.6em}
    h3{font-size:1em;margin-bottom:0} a{color:#0369a1} code{background:#f1f5f9;padding:.1em .35em;border-radius:4px}
    pre{background:#0f172a;color:#e2e8f0;padding:14px;border-radius:6px;overflow:auto}
    pre code{background:none;color:inherit;padding:0}
    blockquote{border-left:3px solid #0369a1;margin:1em 0;padding:.4em 1em;color:#334155}
    table{border-collapse:collapse;width:100%} th,td{border:1px solid #cbd5e1;padding:6px 10px;text-align:left}
    th{background:#f1f5f9} hr{border:none;border-top:1px solid #cbd5e1;margin:1.5em 0} img{max-width:100%}`,
  blog: `
    body{font-family:Georgia,serif;color:#292524;line-height:1.85;max-width:700px;margin:48px auto;padding:0 24px;font-size:18px}
    h1{font-size:2.1em;line-height:1.2;color:#1c1917} h2{font-size:1.5em;color:#44403c}
    h3{font-size:1.2em;color:#57534e} a{color:#b45309;text-decoration:underline;text-underline-offset:3px}
    code{font-family:ui-monospace,Menlo,monospace;background:#fef3c7;padding:.1em .35em;border-radius:4px;font-size:.85em}
    pre{background:#292524;color:#fef3c7;padding:16px;border-radius:10px;overflow:auto}
    pre code{background:none;color:inherit;padding:0}
    blockquote{border-left:4px solid #d97706;background:#fffbeb;margin:1.2em 0;padding:.7em 1.1em;font-style:italic;color:#57534e}
    table{border-collapse:collapse;width:100%} th,td{border:1px solid #d6d3d1;padding:8px 12px;text-align:left}
    th{background:#fef3c7} hr{border:none;text-align:center;margin:2em 0}
    hr::after{content:"• • •";color:#a8a29e;letter-spacing:.5em} img{max-width:100%;border-radius:10px}`,
  dark: `
    body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#0f172a;color:#e2e8f0;line-height:1.7;max-width:760px;margin:40px auto;padding:0 24px}
    h1{font-size:2em;border-bottom:3px solid #f59e0b;padding-bottom:.3em;color:#f8fafc}
    h2{font-size:1.5em;color:#fbbf24;border-bottom:1px solid #334155;padding-bottom:.2em}
    h3{font-size:1.2em;color:#fde68a} a{color:#fbbf24} code{background:#1e293b;color:#fbbf24;padding:.1em .35em;border-radius:4px}
    pre{background:#020617;border:1px solid #1e293b;color:#e2e8f0;padding:16px;border-radius:8px;overflow:auto}
    pre code{background:none;color:inherit;padding:0}
    blockquote{border-left:4px solid #f59e0b;background:#1e293b;margin:1em 0;padding:.6em 1em;color:#cbd5e1}
    table{border-collapse:collapse;width:100%} th,td{border:1px solid #334155;padding:8px 12px;text-align:left}
    th{background:#1e293b} hr{border:none;border-top:2px solid #334155;margin:2em 0} img{max-width:100%;border-radius:8px}`,
};

export function buildStandaloneHtml(md: string, theme: ThemeId): string {
  const title = (md.match(/^#\s+(.+)$/m)?.[1] ?? "MarkFlow Document").replace(/[*_`]/g, "");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title.replace(/</g, "&lt;")}</title>
<style>${THEME_CSS[theme]}</style>
</head>
<body>
${renderMarkdown(md)}
</body>
</html>
`;
}
