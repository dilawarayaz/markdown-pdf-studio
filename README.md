# MarkFlow — Markdown to PDF Studio

Write Markdown, preview it beautifully, and export a print-perfect PDF in one click. Free, no sign-up, 100% client-side — your document never leaves your device.

**Live demo:** https://markdown-pdf-studio-dilawars-projects-825d5766.vercel.app/

## What it does

- **Live split-screen preview** — every keystroke renders instantly next to the editor
- **5 document themes** — Clean, Academic, Resume, Blog and Dark (dark prints on white so no ink is wasted)
- **One-click PDF export** — print-perfect pages via your browser's "Save as PDF"
- **Auto table of contents** — built from your headings, with anchor links
- **Download as `.md` or styled `.html`** — the HTML file carries the theme with it
- **4 sample documents** — Resume, Meeting Notes, Blog Post, How-To Guide
- **Formatting toolbar** — insert headings, bold, lists, links, tables and code blocks at the cursor
- **Document stats** — words, characters, headings and reading time
- **Autosave** — your work is saved in localStorage and restored on your next visit

## Markdown supported

Headings, bold / italic / strikethrough, inline code, fenced code blocks, unordered & ordered lists (nested), tables, blockquotes, links, images and horizontal rules. Raw HTML in your source is escaped, so pasted content can never inject markup.

## Tech stack

- **Next.js 14** (App Router) + **React 18** + **TypeScript**
- **Tailwind CSS**
- Dependency-free Markdown engine written from scratch (`lib/markdown.ts`) — no parser library, no backend, no API keys

## Run it locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

```bash
npm run build   # production build
npm start       # serve the production build
```

## How the PDF export works

Click **Export PDF** → your browser's print dialog opens → choose **"Save as PDF"**. Only the document prints (the editor and toolbars are hidden), with print CSS that keeps headings with their content and avoids breaking code blocks and tables across pages.

## Project structure

```
app/
  page.tsx        # Editor + preview UI, themes, export actions
  layout.tsx      # Metadata
  globals.css     # Tailwind + 5 document themes + print styles
lib/
  markdown.ts     # Dependency-free Markdown parser, TOC + stats
  samples.ts      # Sample documents + welcome document
  exportHtml.ts   # Standalone .html export with embedded theme CSS
test-lib.mts      # Unit tests for the Markdown engine
```

## License

MIT — free to use and modify.
