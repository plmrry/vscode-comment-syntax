# Changelog

All notable changes to this project will be documented here.

## [Unreleased]

### Highlighting

- Added embedded highlighting for `.ts`, `.mts`, and `.cts` with VS Code's
  Tree-sitter tokenizer enabled. The extension uses the same template
  boundaries as hover and applies TextMate theme styles inside those ranges.
- Replaced custom color decorations with theme-aware TextMate highlighting for
  13 embedded languages in JavaScript, JSX, TypeScript, and TSX, including
  `.mjs`, `.cjs`, `.mts`, and `.cts` files.
- Added embedded language IDs for editor token inspection while preserving
  host-language interpolation and the document's language mode.
- Bundled the Svelte TextMate grammar so Svelte templates highlight without
  installing Svelte for VS Code. Svelte hover uses the bundled Tree-sitter
  parser.

### Syntax hover

- Added one local Tree-sitter language server for syntax hover across all 13
  tags, without Docker or external language servers.
- Added Markdown inline parsing to syntax hover.
- Bundled the TSX parser to detect embedded blocks in typed JSX.

### Maintenance

- Moved the extension into an npm monorepo workspace.
- Archived superseded experiments, fixtures, and preview assets.
- Standardized runnable test filenames on `.test.mjs` and updated CI.
  Packaging checks cover the TextMate injections, bundled grammars, and licenses.

### Publishing

- Package from a standalone staging directory so the VSIX can include the npm
  `vscode-jsonrpc` dependency without relying on monorepo hoisting or a vendored
  copy.
- Limited Marketplace publishing to `main` and queued runs so they cannot
  publish concurrently. Pushes still publish patch pre-releases. Manual runs
  let you choose a major or patch bump and a stable release or pre-release.
- Enabled `--skip-duplicate` for both publish paths and removed the workflow's
  explicit version-commit and tag push.

Release dates below are the UTC dates of the tagged commits.

## [2.1.7] - 2026-12-11

- Isolated Tree-sitter failures so a broken grammar no longer prevents other
  tagged snippets in the same document from being highlighted. Failures are
  logged to the **Paul's Syntax Highlighter** output channel.
- Added regression tests for highlighting before and after a C grammar failure,
  and for continuing to highlight Svelte JavaScript and CSS when the embedded
  TypeScript grammar fails.

## [2.1.6] - 2026-12-11

- Made the extension load the Tree-sitter runtime from bundled assets instead
  of resolving it from `node_modules` at runtime.
- Added a prepublish step that copies the runtime JavaScript, WebAssembly,
  declarations, and license, plus the C grammar and its license. Other grammar
  binaries remain bundled as-is. The step fails if a mapped grammar is missing.
- Expanded package checks to verify the bundled assets, initialize the copied
  runtime, load every mapped grammar, compile the highlight queries, and check
  that the grammars can parse empty input.

## [2.1.5] - 2026-12-11

- Added a package validation step to the Marketplace workflow. It checks that
  the generated VSIX contains the then-required `web-tree-sitter` package
  metadata, JavaScript runtime, and WebAssembly binary under `node_modules`.

## [2.1.4] - 2026-12-11

- Added square before-and-after preview images and revised the README
  introduction to credit the extension that inspired this project and explain
  what comment-tagged templates do.

## [2.1.3] - 2026-12-11

- Refined the README preview layout, linked the screenshots at full size, and
  added links to the before-and-after recordings.

## [2.1.2] - 2026-12-11

- Added side-by-side before-and-after screenshots to the README in place of
  embedded videos, and removed the debugging section.

## [2.1.1] - 2026-12-11

- Restored patch version increments and Marketplace pre-release publishing.

## [2.1.0] - 2026-12-11

- Switched the Marketplace workflow to minor version increments and stable
  publishing for this release.

## [2.0.3] - 2026-12-11

- Added before-and-after recordings and reorganized the README around the
  preview, the reason for using Tree-sitter, and the limitations of
  theme-based coloring and community grammars.

## [2.0.2] - 2026-12-11

- Adjusted the formatting of the README's SQL-tagged template example.

## [2.0.1] - 2026-12-11

- First tagged `2.x` version. The package version changed, but the extension
  runtime and bundled grammars were unchanged from `0.0.5`.

## [0.0.5] - 2026-12-11

- Updated the package version and reordered the package file list without
  changing the files it included or the highlighting behavior.

## [0.0.4] - 2026-12-11

- Updated the package and lockfile version to `0.0.4`; no highlighting changes.

## [0.0.3+2026.12.10] - 2026-12-11

- First Git tag. The extension manifest at this tag reported
  `0.0.1+2026.12.10`.
- Added local Tree-sitter highlighting for template literals preceded by a
  language comment, such as `/* sql */`, in JavaScript, JSX, TypeScript, and
  TSX. The extension loads grammars on demand and applies VS Code decorations
  using theme colors.
- Shipped grammars for Bash, C, C++, CSS, Go, JavaScript, Markdown, Ruby,
  Rust, SQL, Svelte, TypeScript, and YAML. Added a second parsing pass for
  Markdown inline content and for JavaScript, TypeScript, and CSS inside Svelte.
