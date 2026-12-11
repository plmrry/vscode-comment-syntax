import { defineConfig } from "oxfmt";

export default defineConfig({
  ignorePatterns: [
    "**/.archive/**",
    "**/assets/vscode-jsonrpc/**",
    "**/.archive/**",
    "**/packages/extension/assets/**",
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
    stylesheet: "./apps/website/src/app/globals.css",
  },
  tabWidth: 2,
  trailingComma: "none",
});
