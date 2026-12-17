export default function Home() {
  return (
    <div className="min-h-screen">
      <header className="border-be border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-5 sm:px-10">
          <a className="flex items-center gap-3 text-sm font-medium" href="#">
            <span
              aria-hidden="true"
              className="flex size-8 items-center justify-center rounded-lg bg-lime-300 font-mono text-xs font-bold text-zinc-950"
            >
              {"</>"}
            </span>
            <span>Comment Syntax</span>
          </a>
          <a
            className="text-sm text-zinc-400 transition-colors hover:text-white"
            href="https://github.com/plmrry/vscode-comment-syntax"
          >
            GitHub <span aria-hidden="true">&nearr;</span>
          </a>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-14 px-6 py-20 sm:px-10 sm:py-28 lg:grid-cols-2 lg:gap-16 lg:py-36">
          <div>
            <p className="font-mono text-xs font-medium tracking-widest text-lime-300 uppercase">
              A VS Code extension
            </p>
            <h1 className="mbs-6 max-w-xl text-5xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl">
              Highlight SQL{" "}
              <span className="text-lime-300">inside TypeScript.</span>
            </h1>
            <p className="mbs-6 max-w-lg text-lg/8 text-zinc-400">
              Put <code>/* sql */</code> before the opening backtick. VS Code
              highlights the query right in your JavaScript or TypeScript file.
            </p>
            <div className="mbs-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              <a
                className="inline-flex items-center gap-3 rounded-lg bg-lime-300 px-5 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-lime-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-300"
                href="https://marketplace.visualstudio.com/items?itemName=paul-murray.vscode-comment-syntax"
              >
                Install for VS Code <span aria-hidden="true">&nearr;</span>
              </a>
              <a
                className="text-sm font-medium text-zinc-300 transition-colors hover:text-white"
                href="#how-it-works"
              >
                See how it works <span aria-hidden="true">&darr;</span>
              </a>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-white/10 bg-zinc-900/70 shadow-2xl shadow-black/30">
            <div className="flex items-center justify-between border-be border-white/10 px-5 py-4">
              <div aria-hidden="true" className="flex gap-1.5">
                <span className="size-2 rounded-full bg-zinc-600" />
                <span className="size-2 rounded-full bg-zinc-600" />
                <span className="size-2 rounded-full bg-zinc-600" />
              </div>
              <span className="font-mono text-xs text-zinc-400">
                example.ts
              </span>
              <span className="font-mono text-xs text-zinc-500">TS</span>
            </div>
            <div className="overflow-x-auto px-6 py-8">
              <pre className="text-sm/7 text-zinc-300">
                <code>
                  <span className="text-violet-300">const</span>
                  {" query = "}
                  <span className="text-zinc-400">{"/* sql */"}</span>
                  {" `\n  "}
                  <span className="text-violet-300">SELECT</span>
                  {" name, email\n  "}
                  <span className="text-violet-300">FROM</span>
                  {" users\n  "}
                  <span className="text-violet-300">WHERE</span>
                  {" id = "}
                  <span className="text-zinc-400">{"${"}</span>
                  <span className="text-sky-300">userId</span>
                  <span className="text-zinc-400">{"}"}</span>
                  {";\n`;"}
                </code>
              </pre>
            </div>
            <div className="flex items-center gap-2 border-bs border-white/10 px-5 py-3 font-mono text-xs text-zinc-400">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-lime-300"
              />
              SQL inside TypeScript
            </div>
          </div>
        </section>

        <section className="border-bs border-white/10" id="how-it-works">
          <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 sm:px-10 lg:grid-cols-2 lg:gap-20">
            <div>
              <p className="font-mono text-xs font-medium tracking-widest text-lime-300 uppercase">
                How it works
              </p>
              <h2 className="mbs-5 max-w-md text-3xl/tight font-semibold tracking-tight sm:text-4xl">
                One marker per template.
              </h2>
              <p className="mbs-5 max-w-lg leading-7 text-zinc-400">
                Use a block comment with the language name. Both{" "}
                <code>/* SQL */</code> and <code>/* sql */</code> work. Only
                whitespace can separate the comment from the backtick.
              </p>
              <p className="mbs-4 max-w-lg text-sm/6 text-zinc-500">
                Try <code>/* css */</code> for styles or <code>/* md */</code>{" "}
                for Markdown. You can mix languages in the same file, including
                JSX and TSX files.
              </p>
            </div>
            <div className="divide-y divide-white/10 border-y border-white/10">
              <div className="py-6">
                <h3 className="font-medium">
                  Highlighting that fits your theme
                </h3>
                <p className="mbs-2 text-sm/6 text-zinc-400">
                  Tree-sitter parses the query. VS Code uses your theme to color
                  SQL keywords like <code>SELECT</code> and <code>FROM</code>.
                </p>
              </div>
              <div className="py-6">
                <h3 className="font-medium">What happens to expressions?</h3>
                <p className="mbs-2 text-sm/6 text-zinc-400">
                  The extension skips <code>{"${userId}"}</code> when
                  highlighting SQL. VS Code handles the TypeScript expression
                  inside the braces.
                </p>
              </div>
              <div className="py-6" id="languages">
                <h3 className="font-medium">Bundled languages</h3>
                <p className="mbs-2 text-sm/6 text-zinc-400">
                  Bash, C, C++, CSS, Go, JavaScript, Markdown, Python, Ruby,
                  Rust, SQL, Svelte, inline Markdown, TSX, TypeScript, and YAML.
                </p>
                <a
                  className="mbs-3 inline-block text-sm text-lime-300 transition-colors hover:text-lime-200"
                  href="https://github.com/plmrry/vscode-comment-syntax#supported-languages"
                >
                  See language details <span aria-hidden="true">&nearr;</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="border-bs border-white/10">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 py-16 sm:flex-row sm:items-center sm:px-10">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">
                Try it in your editor.
              </h2>
              <p className="mbs-2 text-sm text-zinc-400">
                Use VS Code 1.150 or later. All grammars come with the
                extension.
              </p>
            </div>
            <a
              className="inline-flex items-center gap-3 rounded-lg border border-white/20 px-5 py-3 text-sm font-medium text-zinc-100 transition-colors hover:border-white/50 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-300"
              href="https://marketplace.visualstudio.com/items?itemName=paul-murray.vscode-comment-syntax"
            >
              Get the extension <span aria-hidden="true">&nearr;</span>
            </a>
          </div>
        </section>
      </main>

      <footer className="border-bs border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 p-6 text-xs text-zinc-500 sm:px-10">
          <p>Comment-Based Syntax Highlighter for VS Code</p>
          <a
            className="transition-colors hover:text-zinc-300"
            href="https://github.com/plmrry/vscode-comment-syntax"
          >
            Source on GitHub
          </a>
        </div>
      </footer>
    </div>
  );
}
export type Home = typeof Home;
