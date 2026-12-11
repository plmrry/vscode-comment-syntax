import { defineConfig } from "oxfmt";

export default defineConfig({
  ignorePatterns: [
    "**/.archive/**",
    "**/assets/vscode-jsonrpc/**",
    "/.archive/**",
    "/packages/vscode-comment-syntax/**",
  ],
  overrides: [
    {
      excludes: ["**/*.json", "**/*.jsonc"],
      files: [
        "**/*.cjs",
        "**/*.cts",
        "**/*.js",
        "**/*.jsx",
        "**/*.mjs",
        "**/*.mts",
        "**/*.ts",
        "**/*.tsx",
      ],
      options: { trailingComma: "all" },
    },
  ],
  printWidth: 80,
  sortImports: {
    internalPattern: ["#/"],
    newlinesBetween: false,
  },
  sortPackageJson: {
    sortScripts: true,
  },
  sortTailwindcss: {
    stylesheet: "./apps/vscode-comment-syntax-website/src/app/globals.css",
  },
  tabWidth: 2,
  trailingComma: "none",
});
