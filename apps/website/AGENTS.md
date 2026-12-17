<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

`next dev` restores this block if you remove it. Commit it with your changes to keep the working tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Website workspace

This Next.js App Router app is the public landing page for Comment-Based Syntax Highlighter. Keep feature descriptions and examples aligned with the [extension README](../../packages/vscode-comment-syntax/README.md) and [semantic token provider](../../packages/vscode-comment-syntax/src/index.mjs). The extension bundles Tree-sitter grammars and emits semantic tokens only for embedded code. Keep hover previews and language server features out of the copy.

- Check markers against `languages` and `aliases` in the provider. Accept mixed case and whitespace before the backtick. Keep the example’s substitutions visually distinct from embedded keywords.
- Check the minimum VS Code version in the [extension manifest](../../packages/vscode-comment-syntax/package.json) and distinguish stable releases from pre-releases in the [changelog](../../packages/vscode-comment-syntax/CHANGELOG.md).
- Edit the landing page in [src/app/page.tsx](./src/app/page.tsx) and metadata in [src/app/layout.tsx](./src/app/layout.tsx).
- Keep the Tailwind entry in [src/app/globals.css](./src/app/globals.css) and the PostCSS plugin in [postcss.config.mjs](./postcss.config.mjs).
- Check [next.config.mjs](./next.config.mjs) for rendering options and [vercel.ts](./vercel.ts) for deployment settings.
- Consult the [Next.js documentation](https://nextjs.org/docs) and [Tailwind CSS Next.js guide](https://tailwindcss.com/docs/installation/framework-guides/nextjs) when changing the corresponding integration.

## Verification

Run these commands from the repository root.

- `npm run typecheck --workspace=website --include-workspace-root=false` generates route types and runs TypeScript.
- `npm run build --workspace=website --include-workspace-root=false` checks the production build.

See the [root README](../../README.md) for local development commands. For visual changes, check the landing page at narrow and wide viewport sizes and verify the Marketplace and GitHub links.
