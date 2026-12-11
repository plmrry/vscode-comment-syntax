# VSCode Comment-Based Syntax Highlighting

...that works with Tree-Sitter.

## The extension

[VS Code extension](./packages/extension)

## The Website

[Next.js website](./apps/website)

Use Node.js 26 and npm 11. Install workspace dependencies with `npm ci`.

- For local development without a Vercel link:
  `npm exec --workspace=website -- next dev`
- For a linked Vercel project with Portless:
  `npm run dev --workspace=website`
- To build the website:
  `npm exec -- turbo run build --filter=website`
