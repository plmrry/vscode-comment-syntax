# Comment Syntax

In JavaScript and TypeScript, place `/* sql */`, `/* yaml */`, `/* rust */`,
`/* pascal */`, or `/* ruby */` before a template literal. The extension
automatically colors the first 50 characters inside the backticks using the
active theme. Each tag uses a different theme color.

## Publishing

Set up a Marketplace Trusted Publishing policy for the `paul-murray` publisher and match it to `plmrry/vscode-comment-syntax` and `publish.yml`. Bump the version in `package.json` and its npm lockfile before each subsequent release, then run the Publish workflow from GitHub Actions.
