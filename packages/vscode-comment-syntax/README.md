# Comment-Based Syntax Highlighter

Highlight code inside JavaScript and TypeScript template literals in VS Code. Put a language name in a block comment immediately before the opening backtick.

Install [Comment-Based Syntax Highlighter](https://marketplace.visualstudio.com/items?itemName=paul-murray.vscode-comment-syntax) in VS Code 1.150 or later. All grammars are bundled. No additional language extensions are required.

```js
const accentColor = "goldenrod";
const css = /* css */ `
:root {
  --accent: ${accentColor};
}
`;
```

The extension supports `.js`, `.jsx`, `.cjs`, `.mjs`, `.ts`, `.tsx`, `.cts`, and `.mts` files. In this example, the extension highlights the CSS and leaves `${accentColor}` to VS Code. You can mark several templates in one file, each with its own language.

## How it works

Tree-sitter finds marked templates in the host file. The extension loads bundled [Lumis](https://lumis.sh) grammars and queries as needed and sends VS Code semantic tokens only for the embedded code. It skips the marker, backticks, and host expressions inside `${…}`.

Colors depend on your theme. If highlighting is missing, check that semantic highlighting is enabled in VS Code. VS Code can select a different semantic token provider for the file. In a saved file with a supported marker, the extension checks for a competing provider and can register specifically for that file. This can change semantic colors outside the template.

## Supported languages

Markers are case-insensitive. Use `cpp` or `c++` for C++ and `tsx` for TypeScript with JSX. See the [example files](https://github.com/plmrry/vscode-comment-syntax/tree/main/packages/vscode-comment-syntax/test/fixtures).

- Bash — [tree-sitter-bash](https://github.com/tree-sitter/tree-sitter-bash)
- C — [tree-sitter-c](https://github.com/tree-sitter/tree-sitter-c)
- C++ — [tree-sitter-cpp](https://github.com/tree-sitter/tree-sitter-cpp)
- CSS — [tree-sitter-css](https://github.com/tree-sitter/tree-sitter-css)
- Go — [tree-sitter-go](https://github.com/tree-sitter/tree-sitter-go)
- JavaScript — [tree-sitter-javascript](https://github.com/tree-sitter/tree-sitter-javascript)
- Markdown — [tree-sitter-markdown](https://github.com/tree-sitter-grammars/tree-sitter-markdown) (use `markdown` for a document or `markdown_inline` for an inline fragment)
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

- If the block stays one color, check that the editor language is JavaScript, JavaScript React, TypeScript, or TypeScript React. Place the marker directly before the template with only whitespace between them. A newline is fine.
- Run **Developer: Inspect Editor Tokens and Scopes** on an embedded keyword to see which semantic token and theme rule VS Code applied.
- If a marked file looks different with TypeScript Native Preview enabled, compare the same file with and without the marker. The extension does not merge its tokens with another provider’s output.
- If VS Code says this extension requires Svelte for VS Code, update Comment-Based Syntax Highlighter to version 8.0.0 or later and reload the window.

## Credits and history

Inspired by [vscode-comment-tagged-templates](https://github.com/mjbvz/vscode-comment-tagged-templates) by [Matt Bierner](https://github.com/mjbvz).

See the [changelog](./CHANGELOG.md) for release history.
