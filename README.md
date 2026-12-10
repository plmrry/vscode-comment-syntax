# Comment Syntax

In JavaScript and TypeScript, place a language comment before a template literal
to highlight its contents using the active theme. Supported tags are `bash`, `c`,
`cpp`, `css`, `go`, `javascript`, `markdown`, `pascal`, `ruby`, `rust`, `sql`,
`svelte`, `typescript`, and `yaml`. Parsers load locally on demand. Escape
backticks and literal `${` sequences as needed in the surrounding template.

## Tree-sitter smoke test

Run **Run Extension** in VS Code and open a JavaScript or TypeScript file in the
Extension Development Host. The **Paul's Syntax Highlighter** Output channel
reports runtime initialization, syntax trees, and highlighting errors.

The bundled WASM grammars include their upstream MIT licenses:

- Bash: [tree-sitter-bash 0.25.1](https://www.npmjs.com/package/tree-sitter-bash/v/0.25.1)
- C++: [tree-sitter-cpp 0.23.4](https://www.npmjs.com/package/tree-sitter-cpp/v/0.23.4)
- CSS: [tree-sitter-css 0.25.0](https://www.npmjs.com/package/tree-sitter-css/v/0.25.0)
- Go: [tree-sitter-go 0.25.0](https://www.npmjs.com/package/tree-sitter-go/v/0.25.0)
- JavaScript: [tree-sitter-javascript 0.25.0](https://www.npmjs.com/package/tree-sitter-javascript/v/0.25.0)
- Markdown (block and inline): [tree-sitter-markdown v0.5.4](https://github.com/tree-sitter-grammars/tree-sitter-markdown/releases/tag/v0.5.4)
- Pascal: built with Tree-sitter CLI 0.27.2 from [Isopod/tree-sitter-pascal](https://github.com/Isopod/tree-sitter-pascal/tree/3a274dce7346b7d5e3238ff7450e0a45c0701d78)
- Ruby: [tree-sitter-ruby 0.23.1](https://www.npmjs.com/package/tree-sitter-ruby/v/0.23.1)
- Rust: [tree-sitter-rust 0.24.0](https://www.npmjs.com/package/tree-sitter-rust/v/0.24.0)
- SQL: built with Tree-sitter CLI 0.27.2 from [tree-sitter-sql 0.3.13](https://github.com/DerekStride/tree-sitter-sql/tree/v0.3.13)
- Svelte: [@tree-sitter-grammars/tree-sitter-svelte 1.0.2](https://www.npmjs.com/package/@tree-sitter-grammars/tree-sitter-svelte/v/1.0.2), an unofficial community grammar
- TypeScript: [tree-sitter-typescript 0.23.2](https://www.npmjs.com/package/tree-sitter-typescript/v/0.23.2)
- YAML: [tree-sitter-yaml 0.7.1](https://www.npmjs.com/package/@tree-sitter-grammars/tree-sitter-yaml/v/0.7.1)

## Publishing

Set up a Marketplace Trusted Publishing policy for the `paul-murray` publisher and match it to `plmrry/vscode-comment-syntax` and `publish.yml`. Bump the version in `package.json` and its npm lockfile before each subsequent release, then run the Publish workflow from GitHub Actions.
