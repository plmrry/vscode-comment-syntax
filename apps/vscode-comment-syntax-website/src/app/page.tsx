export default function Home() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-20">
      <h1 className="text-4xl font-bold">Comment-Based Syntax Highlighter</h1>
      <p className="mbs-4">
        Highlight embedded languages in JavaScript and TypeScript tagged
        templates in VS Code.
      </p>
      <a
        className="mbs-6 inline-block underline"
        href="https://github.com/plmrry/vscode-comment-syntax"
      >
        View on GitHub
      </a>
    </main>
  );
}
export type Home = typeof Home;
