# Agent Guide

## Project overview

This repository contains a Visual Studio Code extension that highlights tagged
template literals in JavaScript and TypeScript. The extension parses embedded
languages with local Tree-sitter WebAssembly grammars and applies VS Code
decorations using theme color IDs.

- `src/index.mjs` contains extension activation, document scanning, parsing,
  inline-language handling, and decoration logic.
- `src/maps.mjs` maps language tags to Tree-sitter queries, theme colors, and
  grammar WASM paths.
- `assets/<language>/` contains bundled grammar WASM files and their upstream
  licenses.
- `test/javascript.js` and `test/typescript.ts` provide tagged-language
  examples. Other extensions are byte-for-byte copies used to test VS Code
  language IDs.
- `README.md` documents supported tags and current limitations.

## Working instructions

- Keep parser loading lazy: load `web-tree-sitter` and a grammar only when a
  matching tagged template is found.
- Use the exact tag names and grammar keys in `src/maps.mjs`. Add query
  selectors and theme-color mappings there; use `baseColorMap` aliases.
- When adding a grammar, verify that its WASM ABI is compatible with the
  installed `web-tree-sitter`, include its upstream license under
  `assets/<language>/`, add it to `grammarPathsMap`, and ensure package files
  include the asset.
- For embedded languages, reuse the existing grammar maps and parsers where
  possible. Put multi-pass parsing in `inlineParsers` and preserve correct
  source offsets when translating captures to editor ranges.
- Log parser and query failures to the **Paul's Syntax Highlighter** output
  channel. Dispose parser trees and other Tree-sitter resources in `finally`
  blocks.
- Preserve the existing fixtures and user changes. Do not execute fixture
  contents; parse them as text.
- Update the README when supported tags, grammar provenance, or workflow change.

## Validation

Run the relevant checks after source changes:

- `npm run typecheck`
- `npm exec -- oxlint src/index.mjs src/maps.mjs`
- `npm exec -- oxfmt --check src/index.mjs src/maps.mjs`
- `git diff --check`

When adding or changing Tree-sitter queries, compile every query with its
grammar and parse the matching fixture. Check representative captures and
confirm ranges map to the original document text.
