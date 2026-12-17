# Extension development

The extension is standalone. Keep `extensionDependencies` and `extensionPack` out of the manifest. Svelte and all other supported languages must work with only this extension installed.

## Highlighting

- [src/index.mjs](./src/index.mjs) registers a shared semantic token provider for JavaScript, JSX, TypeScript, and TSX. At depth zero, discover blocks and leave the token buffer empty. Run highlight queries only at embedded depths.
- Use Tree-sitter queries to match a language comment followed by a template. Resolve aliases through the supported language list before dynamically importing a grammar.
- Keep parser and query loading lazy. Release each parse tree in `finally` and dispose cached parsers and queries when the extension deactivates.
- Preserve UTF-16 offsets and line endings when masking interpolations. Copy the parent buffer back over each `${…}` range so the embedded grammar cannot color substitutions. Emit ordered, non-overlapping tokens that stay within a line.
- Map query captures to VS Code semantic token types. Leave colors to the active theme. Discard cancelled results and results for stale document versions.
- Keep provider overrides scoped to marked local files with a competing token legend. Check removal of the last marker and document close with TypeScript Native Preview enabled.

## Add a language

1. Add the corresponding `@lumis-sh/wasm-*` runtime package to [package.json](./package.json) and update the root npm lockfile.
2. Update the language list and aliases in the provider. Confirm that the installed `web-tree-sitter` runtime can load the grammar and compile its queries. Check for predicates that require handling in JavaScript.
3. Add a sample to [test/languages](./test/languages) and check the accepted extensions in [scripts/generate-fixtures.mts](./scripts/generate-fixtures.mts). Preserve the insertion marker in each host sample.
4. From this package, run `node scripts/generate-fixtures.mts` and review the generated changes in [test/fixtures](./test/fixtures). Treat fixture contents as text and never execute them.
5. Update the [extension README](./README.md), [root marker list](../../README.md#supported-languages), and [website](../../apps/website/src/app/page.tsx). Check that the packaged VSIX contains the grammar, queries, and license.

## Verify changes

Run these commands from the repository root.

- `npm run typecheck --workspace=vscode-comment-syntax --include-workspace-root=false`
- `npm exec -- oxlint packages/vscode-comment-syntax/src/index.mjs`
- `npm exec -- oxfmt --check packages/vscode-comment-syntax/src/index.mjs packages/vscode-comment-syntax/package.json`
- `git diff --check`

For highlighting changes, check marked and unmarked templates, multiple blocks, interpolations, escaped backticks, Unicode, and both LF and CRLF. Use the **Extension Tests** launch configuration to inspect the rendered result. Record which checks used the actual Extension Development Host.

For packaging changes, follow the [release workflow](../../.github/workflows/publish.yml). Inspect the VSIX manifest and test installation in an empty VS Code profile. The workflow owns the version bump and release tag.
