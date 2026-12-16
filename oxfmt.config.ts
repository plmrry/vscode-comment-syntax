import { defineConfig } from "oxfmt";

export default defineConfig({
  ignorePatterns: [
    "packages/vscode-comment-syntax/assets/**",
    "**/.archive/**",
    "**/assets/vscode-jsonrpc/**",
    "**/packages/extension/assets/**",
    "/.archive/**",
  ],
  overrides: [
    {
      excludeFiles: ["**/*.json", "**/*.jsonc"],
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
    stylesheet: "./apps/website/src/app/globals.css",
  },
  tabWidth: 2,
  trailingComma: "none",
});
