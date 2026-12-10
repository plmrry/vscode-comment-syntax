# Comment Syntax

In JavaScript and TypeScript, place `/* c */` or `/* markdown */` before a
template literal to highlight its contents using the active theme. Parsers load
locally on demand. Escape Markdown backticks inside the JavaScript or TypeScript
template literal.

## Tree-sitter smoke test

Run **Run Extension** in VS Code and open a JavaScript or TypeScript file in the
Extension Development Host. The **Paul's Syntax Highlighter** Output channel
reports runtime initialization, syntax trees, and highlighting errors.

The bundled Markdown block and inline WASM files are from
[tree-sitter-markdown v0.5.4](https://github.com/tree-sitter-grammars/tree-sitter-markdown/releases/tag/v0.5.4)
and include the upstream MIT license.

## Publishing

Set up a Marketplace Trusted Publishing policy for the `paul-murray` publisher and match it to `plmrry/vscode-comment-syntax` and `publish.yml`. Bump the version in `package.json` and its npm lockfile before each subsequent release, then run the Publish workflow from GitHub Actions.
