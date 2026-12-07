export interface SampleDoc {
  id: string;
  label: string;
  markdown: string;
}

export const SAMPLE_DOCS: SampleDoc[] = [
  {
    id: "resume",
    label: "Resume",
    markdown: `# Dilawar Ayaz
**Full Stack Developer** · Rahim Yar Khan, Pakistan · dilawarfullstack@gmail.com

---

## Summary

Full Stack Developer with experience building modern web apps with **Next.js, TypeScript, Node.js** and **Supabase**. I care about clean code, fast pages and products people actually enjoy using.

## Experience

### Full Stack Developer — Coding Solution 24
*Aug 2024 – Present*

- Built serverless web apps with Next.js, TypeScript and MongoDB
- Shipped client projects from idea to production, including a real POS system
- Improved page load times by optimising images and bundle size

### Frontend Developer — Coding Solution 24
*2023 – Jul 2024*

- Built responsive interfaces with React and Tailwind CSS
- Turned Figma designs into pixel-perfect, accessible pages

## Skills

| Area | Technologies |
| --- | --- |
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| Backend | Node.js, Laravel, Supabase, MongoDB |
| Tools | Git, GitHub, Vercel, Figma |

## Education

**BS Computer Science** — NCBA&E

> "Hire for attitude, train for skill — but ship code every day."
`,
  },
  {
    id: "meeting",
    label: "Meeting Notes",
    markdown: `# Weekly Team Sync — 7 December 2026

**Attendees:** Ayesha, Bilal, Sara, Dilawar
**Time:** 10:00 AM – 10:30 AM

---

## What we shipped this week

- [x] New landing page went live on Monday
- [x] Fixed the checkout bug on mobile
- [ ] Dashboard charts — *in progress, due Friday*

## Decisions

1. We will move the release to **Thursday** so QA gets a full day.
2. The new onboarding flow ships behind a feature flag.
3. Standup moves to **9:30 AM** from next week.

## Action items

| Who | Task | Due |
| --- | --- | --- |
| Ayesha | Finalise pricing page copy | Wed |
| Bilal | Review the API rate limits | Thu |
| Dilawar | Deploy the staging build | Today |

## Notes

> The client loved the demo — they asked for the same layout on the reports page too.

Next sync: **Monday, 14 December, 10:00 AM**.
`,
  },
  {
    id: "blog",
    label: "Blog Post",
    markdown: `# Why I Write Markdown for Everything

*By Dilawar · 5 min read*

---

I used to lose notes in ten different apps. Then I discovered **plain-text Markdown** — and I never looked back.

## One file, every device

A \`.md\` file opens anywhere: your editor, your phone, GitHub, even Notion. No lock-in, no formatting surprises.

## It turns into anything

The same file becomes:

- A **PDF** for sharing with clients
- A **web page** with one command
- A **slide deck** with the right tool

## My favourite bits

1. Headings that build a table of contents *for free*
2. Code blocks that actually look good
3. Checklists that feel satisfying to tick off

\`\`\`js
// Markdown is just text — and text lasts forever
const note = "# Hello, future me";
\`\`\`

> Write it once in Markdown. Export it however you need it.

Try it: paste your own notes on the left and watch them turn into a clean document on the right.
`,
  },
  {
    id: "guide",
    label: "How-To Guide",
    markdown: `# How to Brew the Perfect Cup of Chai

*Serves 2 · Prep 5 min · Cook 10 min*

---

## Ingredients

- 2 cups **water**
- 1 cup **milk**
- 2 tsp **black tea leaves**
- 2 **cardamom pods**, lightly crushed
- 1 small piece **ginger**
- Sugar to taste

## Steps

1. Bring the water to a boil with the ginger and cardamom.
2. Add the tea leaves and simmer for **2 minutes**.
3. Pour in the milk and bring back to a gentle boil.
4. Strain into cups and add sugar.

## Tips

- For a stronger brew, simmer the tea a minute longer — *never* boil the milk hard or it will split.
- A pinch of cinnamon makes it taste like a winter morning.

| Variation | Add |
| --- | --- |
| Masala chai | Cinnamon + cloves |
| Doodh patti | More milk, less water |
| Green chai | Green tea instead of black |

> Serve hot, with biscuits. Obviously.
`,
  },
];

export const WELCOME_MARKDOWN = `# Welcome to MarkFlow ✍️

**Write Markdown on the left. Get a beautiful document on the right — then export it as a PDF.**

---

## What you can do here

- **Live preview** — every keystroke renders instantly
- **5 document themes** — Clean, Academic, Resume, Blog and Dark
- **Auto table of contents** — built from your headings
- **Export as PDF** — one click, print-perfect pages
- **Download** your work as \`.md\` or styled \`.html\`

## Try the formatting

This is **bold**, this is *italic*, and this is \`inline code\`.

> Blockquotes look like this — great for callouts and quotes.

### A quick list

- Unlimited items
- Nested lists work too
  - Like this one
- And tables:

| Feature | Included |
| --- | --- |
| Themes | 5 |
| Sign-up | None |
| Your data | Never leaves your device |

\`\`\`js
// Code blocks keep their formatting
const hello = "Markdown to PDF, the easy way";
\`\`\`

---

Pick a **sample document** above, or clear this text and start writing your own.
`;
