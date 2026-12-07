// MarkFlow markdown engine — a small, safe, dependency-free Markdown parser.
// Supports: headings, bold/italic/strikethrough, inline code, code fences,
// links, images, unordered + ordered lists (nested), blockquotes, tables,
// horizontal rules and paragraphs. All raw HTML in the source is escaped,
// so pasted content can never inject markup into the preview.

export interface Heading {
  level: number;
  text: string;
  id: string;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/<[^>]*>/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Inline formatting: `code`, **bold**, *italic*, ~~strike~~, [text](url), ![alt](src). */
export function renderInline(src: string): string {
  // 1. Escape everything first so user HTML can never run.
  let out = escapeHtml(src);

  // 2. Inline code spans (protect contents from further formatting).
  const codeSpans: string[] = [];
  out = out.replace(/`([^`\n]+)`/g, (_m, code: string) => {
    codeSpans.push(`<code>${code}</code>`);
    return `\u0000${codeSpans.length - 1}\u0000`;
  });

  // 3. Images ![alt](src)
  out = out.replace(
    /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g,
    (_m, alt: string, srcUrl: string) =>
      `<img src="${srcUrl}" alt="${alt}" loading="lazy" />`
  );

  // 4. Links [text](url)
  out = out.replace(
    /\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g,
    (_m, text: string, href: string) =>
      `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>`
  );

  // 5. Bold + italic, then bold, then italic, then strikethrough.
  out = out.replace(/\*\*\*([^*]+)\*\*\*/g, "<strong><em>$1</em></strong>");
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/__([^_]+)__/g, "<strong>$1</strong>");
  out = out.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
  out = out.replace(/_([^_\n]+)_/g, "<em>$1</em>");
  out = out.replace(/~~([^~]+)~~/g, "<del>$1</del>");

  // 6. Restore code spans.
  out = out.replace(/\u0000(\d+)\u0000/g, (_m, i: string) => codeSpans[Number(i)]);

  return out;
}

interface TableRow {
  cells: string[];
}

function parseTable(lines: string[], start: number): { html: string; next: number } {
  const splitRow = (line: string): string[] =>
    line
      .trim()
      .replace(/^\||\|$/g, "")
      .split("|")
      .map((c) => c.trim());

  const header = splitRow(lines[start]);
  const aligns: ("left" | "center" | "right")[] = splitRow(lines[start + 1]).map(
    (c) => {
      const t = c.trim();
      if (/^:-+:$/.test(t)) return "center";
      if (/^-+:$/.test(t)) return "right";
      return "left";
    }
  );
  const rows: TableRow[] = [];
  let i = start + 2;
  while (i < lines.length && /^\s*\|/.test(lines[i]) && lines[i].includes("|")) {
    rows.push({ cells: splitRow(lines[i]) });
    i++;
  }
  const th = header
    .map((c, idx) => `<th style="text-align:${aligns[idx] || "left"}">${renderInline(c)}</th>`)
    .join("");
  const tb = rows
    .map(
      (r) =>
        `<tr>${r.cells
          .map((c, idx) => `<td style="text-align:${aligns[idx] || "left"}">${renderInline(c)}</td>`)
          .join("")}</tr>`
    )
    .join("");
  return { html: `<table><thead><tr>${th}</tr></thead><tbody>${tb}</tbody></table>`, next: i };
}

function isTableStart(lines: string[], i: number): boolean {
  if (i + 1 >= lines.length) return false;
  if (!lines[i].includes("|")) return false;
  const sep = lines[i + 1].trim();
  return /^\|?[\s:|-]+\|?$/.test(sep) && sep.includes("-");
}

function parseList(lines: string[], start: number): { html: string; next: number } {
  // Collect consecutive list lines; nesting is by 2-space indentation.
  interface Item {
    indent: number;
    ordered: boolean;
    text: string;
  }
  const items: Item[] = [];
  let i = start;
  const re = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
  while (i < lines.length) {
    const m = lines[i].match(re);
    if (!m) break;
    items.push({
      indent: m[1].replace(/\t/g, "  ").length,
      ordered: /^\d/.test(m[2]),
      text: m[3],
    });
    i++;
  }

  // Build a tiny tree from indentation levels.
  interface Node {
    ordered: boolean;
    text: string;
    children: Node[];
  }
  const roots: Node[] = [];
  const stack: { indent: number; node: Node }[] = [];
  for (const item of items) {
    const node: Node = { ordered: item.ordered, text: item.text, children: [] };
    while (stack.length && stack[stack.length - 1].indent >= item.indent) stack.pop();
    if (stack.length === 0) roots.push(node);
    else stack[stack.length - 1].node.children.push(node);
    stack.push({ indent: item.indent, node });
  }

  const renderNodes = (nodes: Node[]): string => {
    if (!nodes.length) return "";
    const ordered = nodes[0].ordered;
    const tag = ordered ? "ol" : "ul";
    const inner = nodes
      .map(
        (n) =>
          `<li>${renderInline(n.text)}${n.children.length ? renderNodes(n.children) : ""}</li>`
      )
      .join("");
    return `<${tag}>${inner}</${tag}>`;
  };

  return { html: renderNodes(roots), next: i };
}

/** Convert a full Markdown document to HTML. */
export function renderMarkdown(md: string): string {
  const lines = md.replace(/\r\n?/g, "\n").split("\n");
  const out: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Blank line — paragraph separator.
    if (/^\s*$/.test(line)) {
      i++;
      continue;
    }

    // Fenced code block.
    const fence = line.match(/^```(\w*)\s*$/);
    if (fence) {
      const buf: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) {
        buf.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      const lang = fence[1] ? ` class="language-${escapeHtml(fence[1])}"` : "";
      out.push(`<pre><code${lang}>${escapeHtml(buf.join("\n"))}</code></pre>`);
      continue;
    }

    // ATX heading.
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      const level = heading[1].length;
      const text = heading[2].replace(/\s+#+\s*$/, "");
      const id = slugify(text.replace(/[*_`~[\]()!]/g, ""));
      out.push(`<h${level} id="${id}">${renderInline(text)}</h${level}>`);
      i++;
      continue;
    }

    // Horizontal rule.
    if (/^(\s*)(---|\*\*\*|___)\s*$/.test(line)) {
      out.push("<hr />");
      i++;
      continue;
    }

    // Blockquote (consecutive > lines).
    if (/^\s*>/.test(line)) {
      const buf: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) {
        buf.push(lines[i].replace(/^\s*>\s?/, ""));
        i++;
      }
      out.push(`<blockquote>${renderMarkdown(buf.join("\n"))}</blockquote>`);
      continue;
    }

    // Table.
    if (isTableStart(lines, i)) {
      const { html, next } = parseTable(lines, i);
      out.push(html);
      i = next;
      continue;
    }

    // List.
    if (/^(\s*)([-*+]|\d+[.)])\s+/.test(line)) {
      const { html, next } = parseList(lines, i);
      out.push(html);
      i = next;
      continue;
    }

    // Paragraph — gather consecutive non-blank, non-block lines.
    const buf: string[] = [line];
    i++;
    while (
      i < lines.length &&
      !/^\s*$/.test(lines[i]) &&
      !/^(#{1,6}\s|```|\s*>|(\s*)([-*+]|\d+[.)])\s+|(\s*)(---|\*\*\*|___)\s*$)/.test(lines[i]) &&
      !isTableStart(lines, i)
    ) {
      buf.push(lines[i]);
      i++;
    }
    out.push(`<p>${buf.map((l) => renderInline(l)).join("<br />")}</p>`);
  }

  return out.join("\n");
}

/** Headings in document order, for the auto table of contents. */
export function extractHeadings(md: string): Heading[] {
  const headings: Heading[] = [];
  for (const line of md.replace(/\r\n?/g, "\n").split("\n")) {
    const m = line.match(/^(#{1,6})\s+(.+)$/);
    if (m) {
      const text = m[2].replace(/\s+#+\s*$/, "").replace(/[*_`~[\]()!]/g, "");
      headings.push({ level: m[1].length, text, id: slugify(text) });
    }
  }
  return headings;
}

export interface DocStats {
  words: number;
  characters: number;
  lines: number;
  headings: number;
  readingMinutes: number;
}

export function getStats(md: string): DocStats {
  const words = md.trim() ? md.trim().split(/\s+/).length : 0;
  return {
    words,
    characters: md.length,
    lines: md ? md.split("\n").length : 0,
    headings: extractHeadings(md).length,
    readingMinutes: Math.max(1, Math.ceil(words / 200)),
  };
}
