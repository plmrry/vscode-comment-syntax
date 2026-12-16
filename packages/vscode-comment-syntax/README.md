# Comment-Based Syntax Highlighter

Highlight code inside JavaScript and TypeScript template literals in VS Code. Put a language name in a block comment immediately before the opening backtick.

Install [Comment-Based Syntax Highlighter](https://marketplace.visualstudio.com/items?itemName=paul-murray.vscode-comment-syntax) in VS Code 1.150 or later. All grammars are bundled. You can install and uninstall Svelte for VS Code or any other language extension independently.

```js
const accentColor = "goldenrod";
const css = /* css */ `
:root {
  --accent: ${accentColor};
}
`;
```

The extension supports `.js`, `.jsx`, `.cjs`, `.mjs`, `.ts`, `.tsx`, `.cts`, and `.mts` files. Expressions inside `${…}` keep their JavaScript or TypeScript highlighting.

## How it works

The extension uses Tree-sitter queries to find marked templates and classify tokens in both the host file and the embedded code. The [Lumis](https://lumis.sh) packages bundle the WebAssembly grammars and highlight queries. The extension loads them locally as needed and sends one combined set of semantic tokens to VS Code.

Colors depend on your theme. If highlighting is missing, check that semantic highlighting is enabled in VS Code. Other semantic token providers for the same language can affect which provider VS Code selects.

## Supported languages

Markers are case-insensitive. Use `cpp` or `c++` for C++ and `tsx` for TypeScript with JSX. See the [example files](https://github.com/plmrry/vscode-comment-syntax/tree/main/packages/vscode-comment-syntax/test/fixtures).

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
- TypeScript and TSX — [tree-sitter-typescript](https://github.com/tree-sitter/tree-sitter-typescript)
- YAML — [tree-sitter-yaml](https://github.com/tree-sitter-grammars/tree-sitter-yaml)

### Short markers

- `sh` selects Bash.
- `js` and `jsx` select JavaScript.
- `ts` selects TypeScript.
- `md`, `py`, `rb`, `rs`, and `yml` select Markdown, Python, Ruby, Rust, and YAML respectively.

## Troubleshooting

- If the block stays one color, check that the editor language is JavaScript, JavaScript React, TypeScript, or TypeScript React. Place the marker directly before the template with only whitespace between them.
- Run **Developer: Inspect Editor Tokens and Scopes** on an embedded keyword to see which semantic token and theme rule VS Code applied.
- If VS Code says this extension requires Svelte for VS Code, update Comment-Based Syntax Highlighter to version 8.0.0 or later and reload the window.

## Credits and history

Inspired by [vscode-comment-tagged-templates](https://github.com/mjbvz/vscode-comment-tagged-templates) by [Matt Bierner](https://github.com/mjbvz).

See the [changelog](./CHANGELOG.md) for release history.
