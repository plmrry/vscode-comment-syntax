# Comment-Based Syntax Highlighter

Highlight code inside JavaScript and TypeScript template literals in VS Code. Put a language marker such as `/* sql */` immediately before the opening backtick. Tree-sitter finds the marked templates. The extension sends semantic tokens only for embedded code, leaving the surrounding file and expressions inside `${…}` to VS Code.

[Install from the VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=paul-murray.vscode-comment-syntax) or [browse the supported markers and examples](./packages/vscode-comment-syntax/README.md). All language grammars ship with the extension. No other VS Code extensions are required.

## Supported languages

Markers work in JavaScript, JSX, TypeScript, and TSX. They are case-insensitive and can be separated from the backtick by whitespace, including a newline.

- Shell and programming languages — `bash`, `c`, `cpp`, `go`, `javascript`, `python`, `ruby`, `rust`, `typescript`, `tsx`
- Styles and markup — `css`, `markdown`, `svelte`
- Data and queries — `yaml`, `sql`
- Inline Markdown — `markdown_inline`

Aliases include `c++` for `cpp`, `js` and `jsx` for `javascript`, and `ts` for `typescript`. See [all short markers](./packages/vscode-comment-syntax/README.md#short-markers) and the [release history](./packages/vscode-comment-syntax/CHANGELOG.md).

## Develop locally

Use Node.js 26 and npm 11. Run `npm ci` from the repository root. Run the commands below from that same directory.

### VS Code extension

- Open the repository in VS Code and launch **Extension Tests** from Run and Debug.
- In the Extension Development Host, open a [fixture](./packages/vscode-comment-syntax/test/fixtures), such as [TypeScript with Rust](./packages/vscode-comment-syntax/test/fixtures/typescript-rust.ts).
- Use **Developer: Inspect Editor Tokens and Scopes** to verify that this extension supplies tokens inside the marked block and skips the marker, backticks, interpolations, and surrounding code.
- See the [extension development guide](./packages/vscode-comment-syntax/AGENTS.md) for parser changes and fixture generation.

### Website

The [Next.js app](./apps/website) is the extension's landing page.

- Start Next.js directly with `npm exec --workspace=website --include-workspace-root=false -- next dev`.
- For a linked Vercel project, use `npm run dev --workspace=website --include-workspace-root=false` to load the environment and run through Portless.
- Build with `npm exec -- turbo run build --filter=website`.

## Check changes

- Run `npm run typecheck` for the root TypeScript project.
- Run `npm run typecheck --workspaces --include-workspace-root=false` for the website and extension. The website generates Next.js route types first.
- Run `git diff --check` before committing.

## Publish

The [Publish workflow](./.github/workflows/publish.yml) uses the higher of the extension manifest version and the latest Marketplace version.

- A push to `main` increments the minor version and publishes a prerelease.
- A manual run publishes a stable release from `main` with the next major version.

The workflow packages the extension separately from the website, checks for VS Code extension dependencies, and publishes with OIDC. After publication it commits the updated manifest and lockfile and pushes the matching Git tag.
