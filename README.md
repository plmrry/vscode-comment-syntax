# VSCode Comment-Based Syntax Highlighting

...that works with Tree-Sitter.

## The extension

[VS Code extension](./packages/vscode-comment-syntax)

## The Website

[Next.js website](./apps/vscode-comment-syntax-website)

Use Node.js 26 and npm 11. Install workspace dependencies with `npm ci`.

- For local development without a Vercel link:
  `npm exec --workspace=vscode-comment-syntax-website -- next dev`
- For a linked Vercel project with Portless:
  `npm run dev --workspace=vscode-comment-syntax-website`
- To build the website:
  `npm exec -- turbo run build --filter=vscode-comment-syntax-website`
