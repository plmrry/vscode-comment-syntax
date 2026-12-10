# Comment Syntax

Highlight code embedded in JavaScript and TypeScript template literals by
putting a language tag in a comment immediately before the template:

```js
const query = /* sql */ `
SELECT users.name
FROM users
WHERE users.active = TRUE;
`;
```

The extension parses the tagged content locally with Tree-sitter and colors
syntax using the active VS Code theme. Parsers load on demand. Escape backticks
and literal `${` sequences when needed inside the host template literal.

## Why this way?

VS Code's newer Tree-sitter workflow does not consume TextMate grammar
definitions. Rather than write and maintain a separate parser for every
language, this extension uses WebAssembly builds of community-supported
Tree-sitter parsers and their query syntax to identify code elements and apply
editor decorations.

This is a do-it-yourself bridge: it lets us parse embedded snippets with
Tree-sitter today, while keeping each parser local to the extension. Grammar
quality and language coverage depend on the upstream projects, and embedded
language blocks such as Svelte scripts and styles need additional parsing
steps.

### Related VS Code extensions

These extensions offer related embedded-language or template-literal
highlighting features; they are not necessarily implemented with Tree-sitter:

- [ES6 String HTML](https://marketplace.visualstudio.com/items?itemName=Tobermory.es6-string-html) highlights HTML, SQL, XML, SVG, CSS, GLSL, and JavaScript/TypeScript in multiline template strings.
- [lit-html](https://marketplace.visualstudio.com/items?itemName=bierner.lit-html) adds HTML syntax highlighting and IntelliSense inside tagged template strings.
- [vscode-styled-components](https://marketplace.visualstudio.com/items?itemName=styled-components.vscode-styled-components) provides syntax highlighting and IntelliSense for styled-components.

## Supported Languages

### Supported and Beautiful

- None currently. The highlighting works, but the presentation and language
  coverage still need refinement.

### Supported and Ugly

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

### Why is it Hideous?

Highlight colors come from the theme color IDs provided by VS Code, rather than
custom colors chosen for each language. The available IDs and their intended
uses vary by theme, so some combinations may look awkward or have poor contrast.
See the [VS Code Theme Color reference](https://code.visualstudio.com/api/references/theme-color)
for the available theme colors.

### Not Yet Supported

These are examples of languages that could be added; this is not an exhaustive
list:

- C#
- Elixir
- Java
- Kotlin
- PHP
- Python
- Swift
- TOML

Having an upstream Tree-sitter parser does not automatically make a language
supported here; its WASM grammar, queries, and decorations still need to be
integrated.

## Debugging

Run **Run Extension** in VS Code and inspect the **Paul's Syntax Highlighter**
Output channel. It reports parser initialization, syntax trees, and highlighting
errors.

## Grammar licenses

Bundled grammar WASM files and their upstream licenses are under `assets/`.
The Pascal and SQL WASM files were built with Tree-sitter CLI 0.27.2 from their
upstream grammars.

