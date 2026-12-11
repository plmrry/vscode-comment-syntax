# Comment Syntax

Highlight embedded code in JavaScript, JSX, TypeScript, and TSX template literals and inspect its
syntax on hover. Put a language comment immediately before the opening backtick,
on the same line:

```js
const query = /* sql */ `
SELECT users.name
FROM users
WHERE users.active = TRUE;
`;
```

Try the examples in [`test/fixtures/`](./test/fixtures/) in the Extension
Development Host. Supported file extensions include `.js`, `.jsx`, `.mjs`,
`.cjs`, `.ts`, `.tsx`, `.mts`, and `.cts`.

## How it works

- **Highlighting:** TextMate injections use VS Code's language grammars and your
  active theme, without custom color decorations or a semantic token provider.
  **Inspect Editor Tokens and Scopes** can show the embedded language, while
  `${…}` expressions use the host grammar and the document keeps its original
  language mode. The injections do not apply when VS Code uses its Tree-sitter
  tokenizer.
- **Hover:** One local language server uses bundled Tree-sitter WebAssembly
  grammars to find the block under the cursor and show its syntax node and
  nearby code. It leaves surrounding host code and interpolations to VS Code.
  No Docker or external language server is required. Hover is syntax-based;
  it does not provide type checking, completions, or diagnostics.

## Supported Languages

Use the language name in lowercase as the tag, except C++ uses `cpp`. All 14
tags support syntax hover. Pascal and Svelte highlighting require installed
TextMate grammars with the `source.pascal` and `source.svelte` scopes,
respectively. Markdown's inline grammar is loaded as needed within `markdown`
blocks; it is not a separate tag.

- Bash — [tree-sitter-bash](https://github.com/tree-sitter/tree-sitter-bash)
- C — [tree-sitter-c](https://github.com/tree-sitter/tree-sitter-c)
- C++ — [tree-sitter-cpp](https://github.com/tree-sitter/tree-sitter-cpp)
- CSS — [tree-sitter-css](https://github.com/tree-sitter/tree-sitter-css)
- Go — [tree-sitter-go](https://github.com/tree-sitter/tree-sitter-go)
- JavaScript — [tree-sitter-javascript](https://github.com/tree-sitter/tree-sitter-javascript)
- Markdown — [tree-sitter-markdown](https://github.com/tree-sitter-grammars/tree-sitter-markdown) (block and inline grammars)
- Pascal — [tree-sitter-pascal](https://github.com/Isopod/tree-sitter-pascal)
- Ruby — [tree-sitter-ruby](https://github.com/tree-sitter/tree-sitter-ruby)
- Rust — [tree-sitter-rust](https://github.com/tree-sitter/tree-sitter-rust)
- SQL — [tree-sitter-sql](https://github.com/DerekStride/tree-sitter-sql)
- Svelte — [tree-sitter-svelte](https://github.com/tree-sitter-grammars/tree-sitter-svelte) (unofficial community grammar)
- TypeScript — [tree-sitter-typescript](https://github.com/tree-sitter/tree-sitter-typescript)
- YAML — [tree-sitter-yaml](https://github.com/tree-sitter-grammars/tree-sitter-yaml)

## Grammar licenses

Bundled grammar WASM files and their upstream licenses are under `assets/`.
The Pascal and SQL WASM files were built with Tree-sitter CLI 0.27.2 from their
upstream grammars.

## Packaging

VS Code packaging and publishing run `npm run vscode:prepublish` automatically.
This copies the installed `web-tree-sitter` JavaScript runtime, WASM, type
declarations, and license into `assets/web-tree-sitter/` and verifies that every
mapped grammar exists. Archive files are not included in the extension package.

Runtime imports and grammar loading use these local assets, not `node_modules`.
Run the prepublish command manually after installing or updating dependencies
when developing locally. Run `node --test test/*.test.mjs` to check hover
routing, packaged files, and grammar compatibility.

## Publishing

Each push to `main` increments the patch version and publishes a Marketplace
pre-release. For a manual release, open **Actions → Publish → Run workflow** and
select `main`. Choose **major** or **patch** for **Version bump**, and check
**Publish as a pre-release** if desired. The defaults are a major bump and a
stable release. Both paths check packaged assets before publishing and skip
duplicate versions.

## Credits and history

Inspired by [vscode-comment-tagged-templates](https://github.com/mjbvz/vscode-comment-tagged-templates).
Earlier color, semantic token, and completion experiments live in
[`.archive/`](./.archive/). See the [changelog](./CHANGELOG.md) for release history.
