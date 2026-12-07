import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MarkFlow — Markdown to PDF Studio",
  description:
    "Write Markdown and export a beautiful, print-perfect PDF in one click. Live preview, 5 document themes, auto table of contents, sample documents. Free, no sign-up, 100% client-side.",
  keywords: [
    "markdown to pdf",
    "markdown editor",
    "markdown to pdf converter",
    "markdown preview",
    "md to pdf",
    "markdown studio",
  ],
  openGraph: {
    title: "MarkFlow — Markdown to PDF Studio",
    description:
      "Write Markdown, preview it beautifully, export a print-perfect PDF. Free, no sign-up, nothing uploaded.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-100 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
