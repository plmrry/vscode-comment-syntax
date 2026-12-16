# Comment-Based Syntax Highlighter

Highlight code inside JavaScript and TypeScript template literals in VS Code. Put a language name in a block comment immediately before the opening backtick.

All grammars are bundled. You can install and uninstall Svelte for VS Code or any other language extension independently.

```js
const css = /* css */ `
:root {
  .foo {
    color: goldenrod;
  }
}
`;
```

The extension supports `.js`, `.jsx`, `.cjs`, `.mjs`, `.ts`, `.tsx`, `.cts`, and `.mts` files. Expressions inside `${…}` keep their JavaScript or TypeScript highlighting.

## How it works

The extension uses Tree-sitter queries to find marked templates and classify tokens in both the host file and the embedded code. The [Lumis](https://lumis.sh) packages bundle the WebAssembly grammars and highlight queries. The extension loads them locally as needed and sends one combined set of semantic tokens to VS Code.

Colors depend on your theme. If highlighting is missing, check that semantic highlighting is enabled in VS Code. Other semantic token providers for the same language can affect which provider VS Code selects.

## Supported languages

Use the lowercase language name as the marker. For C++, use `cpp`. See the [example files](https://github.com/plmrry/vscode-comment-syntax/tree/main/packages/vscode-comment-syntax/test/fixtures).

- Bash — [tree-sitter-bash](https://github.com/tree-sitter/tree-sitter-bash)
- C — [tree-sitter-c](https://github.com/tree-sitter/tree-sitter-c)
- C++ — [tree-sitter-cpp](https://github.com/tree-sitter/tree-sitter-cpp)
- CSS — [tree-sitter-css](https://github.com/tree-sitter/tree-sitter-css)
- Go — [tree-sitter-go](https://github.com/tree-sitter/tree-sitter-go)
- JavaScript — [tree-sitter-javascript](https://github.com/tree-sitter/tree-sitter-javascript)
- Markdown — [tree-sitter-markdown](https://github.com/tree-sitter-grammars/tree-sitter-markdown) (block and inline grammars)
- Python — [tree-sitter-python](https://github.com/tree-sitter/tree-sitter-python)
- Ruby — [tree-sitter-ruby](https://github.com/tree-sitter/tree-sitter-ruby)
- Rust — [tree-sitter-rust](https://github.com/tree-sitter/tree-sitter-rust)
- SQL — [tree-sitter-sql](https://github.com/DerekStride/tree-sitter-sql)
- Svelte
- TypeScript — [tree-sitter-typescript](https://github.com/tree-sitter/tree-sitter-typescript)
- YAML — [tree-sitter-yaml](https://github.com/tree-sitter-grammars/tree-sitter-yaml)

## Credits and history

Inspired by [vscode-comment-tagged-templates](https://github.com/mjbvz/vscode-comment-tagged-templates) by [Matt Bierner](https://github.com/mjbvz).

See the [changelog](./CHANGELOG.md) for release history.
