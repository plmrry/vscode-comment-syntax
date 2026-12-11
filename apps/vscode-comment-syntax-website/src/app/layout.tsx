import type { Metadata } from "next";
import type React from "react";
import "./globals.css";

export const metadata: Metadata = {
  description:
    "Embedded-language highlighting for tagged templates in VS Code.",
  title: "Comment-Based Syntax Highlighter",
};

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{props.children}</body>
    </html>
  );
}
export type RootLayout = typeof RootLayout;
