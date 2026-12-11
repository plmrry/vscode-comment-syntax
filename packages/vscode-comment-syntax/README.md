# VSCode Comment-Based Syntax Highlighting

Highlight embedded code in JavaScript, JSX, TypeScript, and TSX template literals and inspect its
syntax on hover. Put a language comment immediately before the opening backtick,
on the same line:

Make this:

```js
const css = /* css */ `
:root {
  .foo {
    color: goldenrod;
  }
}
`;
```

Look like this:

```css
:root {
  .foo {
    color: goldenrod;
  }
}
```

HEAVILY inspired by [vscode-comment-tagged-templates](https://github.com/mjbvz/vscode-comment-tagged-templates) by [Matt Bierner](https://github.com/mjbvz) — the problem is Tree-Sitter, which VSCode is quietly introducing, and which breaks most TextMate-based syntax highlighting.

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

Use the language name in lowercase as the tag, except C++ uses `cpp`. All 13
tags support syntax hover. Svelte highlighting uses the `source.svelte` grammar
from the required [Svelte for VS Code](https://marketplace.visualstudio.com/items?itemName=svelte.svelte-vscode)
extension, which VS Code installs as a dependency. Markdown's inline grammar is
loaded as needed within `markdown` blocks; it is not a separate tag.

- Bash — [tree-sitter-bash](https://github.com/tree-sitter/tree-sitter-bash)
- C — [tree-sitter-c](https://github.com/tree-sitter/tree-sitter-c)
- C++ — [tree-sitter-cpp](https://github.com/tree-sitter/tree-sitter-cpp)
- CSS — [tree-sitter-css](https://github.com/tree-sitter/tree-sitter-css)
- Go — [tree-sitter-go](https://github.com/tree-sitter/tree-sitter-go)
- JavaScript — [tree-sitter-javascript](https://github.com/tree-sitter/tree-sitter-javascript)
- Markdown — [tree-sitter-markdown](https://github.com/tree-sitter-grammars/tree-sitter-markdown) (block and inline grammars)
- Ruby — [tree-sitter-ruby](https://github.com/tree-sitter/tree-sitter-ruby)
- Rust — [tree-sitter-rust](https://github.com/tree-sitter/tree-sitter-rust)
- SQL — [tree-sitter-sql](https://github.com/DerekStride/tree-sitter-sql)
- Svelte
- TypeScript — [tree-sitter-typescript](https://github.com/tree-sitter/tree-sitter-typescript)
- YAML — [tree-sitter-yaml](https://github.com/tree-sitter-grammars/tree-sitter-yaml)

## Unsupported Languages (Coming Soon)

- Python
- Elm
- Kotlin
- Java
- Closure
- Haskell
- Machine Code
- Binary

## Grammar licenses

Bundled grammar WASM files and their upstream licenses are under `assets/`.
The SQL WASM file was built with Tree-sitter CLI 0.27.2 from its upstream
grammar.

## Credits and history

Inspired by [vscode-comment-tagged-templates](https://github.com/mjbvz/vscode-comment-tagged-templates) by [Matt Bierner](https://github.com/mjbvz).

See the [changelog](/CHANGELOG.md) for release history.
