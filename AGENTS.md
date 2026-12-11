# Agent Guide

## Project overview

This VS Code extension highlights comment-tagged template literals in
JavaScript and JSX using TextMate. One local language server uses bundled
Tree-sitter WebAssembly grammars to provide syntax hover for all 14 tags.

- `src/index.mjs` activates the extension and connects to the language server.
- `src/embedded-language-server.mjs` detects tagged templates and serves hover.
- `src/maps.mjs` lists Tree-sitter grammar paths, including Markdown's inline
  parser, which is not a standalone tag.
- `syntaxes/` contains the TextMate injections; `package.json` maps embedded
  scopes to VS Code language IDs.
- `assets/<language>/` contains bundled grammar WASM files and their upstream
  licenses.
- `test/javascript.js`, `test/javascript.jsx`, and `test/simple.js` provide
  tagged-language examples for manual verification. Historical fixtures live
  in `.archive/test/`.
- `README.md` documents supported tags and current limitations.

## Working instructions

- Keep parser loading lazy: load the JavaScript parser on demand for hover,
  and load embedded parsers only for matching blocks.
- Keep supported tags consistent between the language server and TextMate
  injections. Do not add custom color mappings.
- When adding a grammar, verify that its WASM ABI is compatible with the
  installed `web-tree-sitter`, include its upstream license under
  `assets/<language>/`, add it to `grammarPathsMap`, and ensure package files
  include the asset.
- Preserve host document offsets when mapping embedded hover results. Keep
  `${…}` interpolations in JavaScript and outside embedded hover.
- Log language server failures to the **Embedded Languages** output
  channel. Dispose parser trees and other Tree-sitter resources in `finally`
  blocks.
- Preserve the existing fixtures and user changes. Do not execute fixture
  contents; parse them as text.
- Update the README when supported tags, grammar provenance, or workflow change.

## Validation

Run the relevant checks after source changes:

- `npm run typecheck`
- `npm exec -- oxlint src/index.mjs src/embedded-language-server.mjs src/maps.mjs`
- `npm exec -- oxfmt --check src/index.mjs src/embedded-language-server.mjs src/maps.mjs`
- `git diff --check`

Run `node --test test/package.test.mjs` after changing packaged grammars and
`node --test test/embedded-language-server.test.mjs` after changing hover behavior.
