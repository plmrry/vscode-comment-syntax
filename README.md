# Comment Syntax

> [!NOTE]
> This is _heavity_ inspired by [vscode-comment-tagged-templates](https://github.com/mjbvz/vscode-comment-tagged-templates)
> by [Matt Binler](https://github.com/mattbinler) — the only difference is it
> works with Tree-sitter-based syntax highlighting in VSCode.

## What is it?

Highlight code embedded in JavaScript and TypeScript template literals by
putting a language tag in a comment immediately before the template:

```js
const query = /* sql */ `
SELECT users.name
FROM users
WHERE users.active = TRUE;
```

## Preview

|                                            Before                                             |                                           After                                            |
| :-------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------: |
|                                    No Syntax Highlighting                                     |                                   Hideous but Functional                                   |
| [![Before: No Syntax Highlighting](./preview-assets/before.png)](./preview-assets/before.png) | [![After: Hideous but Functional](./preview-assets/after.png)](./preview-assets/after.png) |
|                      [See the Before Video](./preview-assets/before.mp4)                      |                     [See the After Video](./preview-assets/after.mp4)                      |

## About

This was 100% inspired by [Matt Binler](https://github.com/mattbinler)'s plugin [vscode-comment-tagged-templates](https://github.com/mjbvz/vscode-comment-tagged-templates). It's a great plugin — but
the VSCode team has started quietly rolling out [Tree-Sitter-based syntax highlighting](https://code.visualstudio.com/updates/v1_99/#_tree-sitter-based-syntax-highlighting-preview).

[Tree-Sitter](https://tree-sitter.github.io/tree-sitter/) is wonderfully fast,
but **it totally breaks any TextMate-based syntax highlighting**, including
`vscode-comment-tagged-templates` and similar extensions that rely on TextMate grammars.

## The No-Tree-Sitter Alternative

Basically: Do It Yourself. This extension loads a number of community-supported
Tree-sitter AST parsers (see [`/assets`](./assets) for the WebAssembly builds).
It loads these as-needed, parses inline syntax trees, and applies theme coloring.

## Experimental Go semantic tokens

Enable `commentSyntax.goSemanticTokens` to map captures in Go-tagged JavaScript
templates to semantic token types. Go's `type` keyword uses a custom token
whose TextMate fallback is JavaScript's `const` scope (`storage.type.js`).
Themes may style it differently when semantic rules or surrounding scopes
apply. Enable semantic highlighting in VS Code. Go decorations are disabled
in this mode.

VS Code selects a semantic token provider for the entire document. This
experimental provider may replace JavaScript's semantic highlighting, even in
files without Go snippets, or another provider may be selected instead. The
document's language mode remains JavaScript.

## About Those Theme Colors

There's a problem: Unfortunately, VSCode doesn't let you grab any old Theme color.
There's a [restrictive list](https://code.visualstudio.com/api/references/theme-color) of
theme variables you can choose, without having to hard code color values and
ruin somone's theme.

That's why, currently, the syntax highlighting looks terrible. It's a work in progress.

## Caveats

This is a do-it-yourself bridge: it lets us parse embedded snippets with
Tree-sitter today, while keeping each parser local to the extension. Grammar
quality and language coverage depend on the upstream projects, and embedded
language blocks such as Svelte scripts and styles need additional parsing
steps. If a grammar fails, the extension logs the error in the **Paul's Syntax
Highlighter** output channel and continues highlighting other snippets.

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

## Grammar licenses

Bundled grammar WASM files and their upstream licenses are under `assets/`.
The Pascal and SQL WASM files were built with Tree-sitter CLI 0.27.2 from their
upstream grammars.

## Packaging

VS Code packaging and publishing run `npm run vscode:prepublish` automatically.
This copies the installed `web-tree-sitter` JavaScript runtime, WASM, type
declarations, and license into `assets/web-tree-sitter/`, and the `tree-sitter-c`
WASM and license into `assets/c/`. Other grammars remain bundled in `assets/`;
the script checks that every mapped grammar exists before packaging.

Runtime imports and grammar loading use these local assets, not `node_modules`.
Run the prepublish command manually after installing or updating dependencies
when developing locally, then run `node test/package.mjs` to check packaged
assets and load every grammar with the copied runtime.

## Publishing

Each push to `main` increments the patch version and publishes a Marketplace
pre-release. To increment the minor version and publish a stable release, open
**Actions → Publish → Run workflow** and select `main`. Each run builds the head
of `main` at checkout and pushes the version commit and tag after publishing.
