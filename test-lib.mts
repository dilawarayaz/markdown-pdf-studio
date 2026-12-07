// Quick node tests for lib/markdown.ts — run with:
//   npx tsc lib/markdown.ts --module esnext --target es2020 --outDir /tmp/mdtest && node /tmp/mdtest/markdown.js
// (Or simply: node --experimental-strip-types — kept simple: compile then run.)
import { renderMarkdown, extractHeadings, getStats } from "./lib/markdown.js";

let pass = 0;
let fail = 0;
function check(name: string, cond: boolean, extra = "") {
  if (cond) {
    pass++;
    console.log(`PASS ${name}`);
  } else {
    fail++;
    console.log(`FAIL ${name} ${extra}`);
  }
}

const h1 = renderMarkdown("# Hello World");
check("h1", h1.includes('<h1 id="hello-world">Hello World</h1>'), h1);

const fmt = renderMarkdown("This is **bold** and *italic* and `code`.");
check(
  "inline formatting",
  fmt.includes("<strong>bold</strong>") && fmt.includes("<em>italic</em>") && fmt.includes("<code>code</code>"),
  fmt
);

const list = renderMarkdown("- one\n- two\n  - nested\n- three");
check(
  "nested list",
  list.includes("<ul>") && list.includes("<li>one</li>") && list.includes("<li>nested</li>"),
  list
);

const ol = renderMarkdown("1. first\n2. second");
check("ordered list", ol.includes("<ol>") && ol.includes("<li>first</li>"), ol);

const table = renderMarkdown("| A | B |\n| --- | --- |\n| 1 | 2 |");
check(
  "table",
  table.includes("<table>") && table.includes("<th") && table.includes(">2</td>"),
  table
);

const code = renderMarkdown("```js\nconst x = 1;\n```");
check("code fence", code.includes("<pre>") && code.includes("const x = 1;"), code);

const quote = renderMarkdown("> hello quote");
check("blockquote", quote.includes("<blockquote>") && quote.includes("hello quote"), quote);

const link = renderMarkdown("[Google](https://google.com)");
check("link", link.includes('<a href="https://google.com"'), link);

const img = renderMarkdown("![alt](https://example.com/x.png)");
check("image", img.includes('<img src="https://example.com/x.png"'), img);

const xss = renderMarkdown("<script>alert(1)</script>");
check("html escaped", !xss.includes("<script>") && xss.includes("&lt;script&gt;"), xss);

const strike = renderMarkdown("~~deleted~~");
check("strikethrough", strike.includes("<del>deleted</del>"), strike);

const heads = extractHeadings("# A\n## B\n### C\nplain");
check(
  "extract headings",
  heads.length === 3 && heads[1].level === 2 && heads[1].id === "b",
  JSON.stringify(heads)
);

const stats = getStats("# Title\n\nHello world this is a test.");
check("stats words", stats.words === 8, JSON.stringify(stats));
check("stats headings", stats.headings === 1, JSON.stringify(stats));
check("stats reading", stats.readingMinutes === 1, JSON.stringify(stats));

const hr = renderMarkdown("para\n\n---\n\npara2");
check("hr", hr.includes("<hr"), hr);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
