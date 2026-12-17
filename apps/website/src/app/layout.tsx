import type { Metadata } from "next";
import type React from "react";
import "./globals.css";

export const metadata: Metadata = {
  description:
    "Highlight SQL, CSS, Markdown, and more inside JavaScript and TypeScript template literals in VS Code with a language comment.",
  title: "Comment-Based Syntax Highlighter",
};

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html className="scheme-only-dark" lang="en">
      <body className="bg-zinc-950 font-sans text-zinc-100 antialiased">
        {props.children}
      </body>
    </html>
  );
}
export type RootLayout = typeof RootLayout;
