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
Open [`test/languages/`](./test/languages/) to compare the same examples in
standalone files. It also includes a Python sample for comparison; Python is
not a supported template tag.

## How it works

- **Highlighting:** TextMate injections use VS Code's language grammars, a
  bundled Svelte grammar, and your active theme. When VS Code's Tree-sitter
  preference is enabled for the host language, the extension finds template
  boundaries with its bundled Tree-sitter parser, tokenizes the snippet with
  TextMate, and applies theme colors as editor decorations. In both modes,
  `${…}` expressions keep host highlighting and the document keeps its
  original language mode. **Inspect Editor Tokens and Scopes** shows native
  tokens, not the decoration colors.
- **Snippet preview:** With the cursor in a tagged template, run
  **Comment Syntax: Open Snippet Preview** from the Command Palette. This opens
  an untitled snapshot beside the source in the snippet's language, with
  interpolations replaced by whitespace. VS Code applies native syntax and,
  when the theme and installed language provider support it, semantic
  highlighting. The preview does not edit or track changes to the source.
- **Experimental inline semantic highlighting:** Enable
  `commentSyntax.experimentalInlineSemanticTokens` to combine the built-in
  JS/TS semantic tokens with tokens from `javascript` and `typescript`
  snippets in file-backed JS/TS editors. VS Code applies the active theme's
  semantic styles and scope fallbacks. With a Tree-sitter host, these two
  tags use semantic tokens instead of inline decorations, so syntax-only
  text such as keywords and punctuation may retain host string coloring.
  Other tags keep their existing highlighting. Disable the experiment if
  another extension supplies host semantic tokens or if the built-in range
  provider does not return tokens for the file.
- **Hover (off by default):** Enable `commentSyntax.syntaxHover` to show a
  floating preview with the syntax node and nearby code in a tagged template.
  The local language server uses bundled Tree-sitter grammars and leaves
  surrounding code and interpolations to VS Code. This setting does not affect
  the **Open Snippet Preview** command or inline highlighting.

## Supported Languages

Use the language name in lowercase as the tag, except C++ uses `cpp`. All 13
tags support syntax hover. Svelte highlighting and hover in tagged templates
work without Svelte for VS Code. This extension does not provide standalone
`.svelte` file support. Markdown's inline grammar is loaded as needed within
`markdown` blocks; it is not a separate tag.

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

The bundled Svelte TextMate grammar comes from
[Svelte Language Tools `extensions-110.3.4`](https://github.com/sveltejs/language-tools/blob/extensions-110.3.4/packages/svelte-vscode/syntaxes/svelte.tmLanguage.src.yaml).
It uses a separate scope and is not associated with standalone files. Its
JavaScript, TypeScript, and CSS rules are adapted for nested templates.
Its MIT license is in [`assets/svelte-textmate/LICENSE`](./assets/svelte-textmate/LICENSE).

## Credits and history

Inspired by [vscode-comment-tagged-templates](https://github.com/mjbvz/vscode-comment-tagged-templates) by [Matt Bierner](https://github.com/mjbvz).

See the [changelog](/CHANGELOG.md) for release history.
