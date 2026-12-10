import * as vscode from "vscode";

export function activate(context) {
  const parserPromise = (async () => {
    const { Language, Parser } = await import("web-tree-sitter");
    await Parser.init();
    const language = await Language.load(
      context.asAbsolutePath("node_modules/tree-sitter-c/tree-sitter-c.wasm"),
    );
    const parser = new Parser();
    parser.setLanguage(language);
    context.subscriptions.push({ dispose: () => parser.delete() });
    return parser;
  })();

  async function decorate(editor) {
    const { document } = editor;
    if (
      document.languageId !== "javascript" &&
      document.languageId !== "typescript"
    ) {
      return;
    }

    const parser = await parserPromise;
    const pattern =
      /\/\*\s*c\s*\*\/\s*`(?<source>(?:\\[\s\S]|[^\\`])*)`/g;

    for (const match of document.getText().matchAll(pattern)) {
      const { source } = match.groups;
      const tree = parser.parse(source);
      if (!tree) throw new Error("The C parser returned no syntax tree.");

      try {
        console.log("[Comment Syntax] Tree-sitter C tree:", tree.rootNode.toString());
      } finally {
        tree.delete();
      }
    }
  }

  function decorateEditors(editors) {
    for (const editor of editors) {
      void decorate(editor).catch((error) => {
        console.error("[Comment Syntax] Failed to parse C template:", error);
      });
    }
  }

  context.subscriptions.push(
    vscode.window.onDidChangeVisibleTextEditors(decorateEditors),
    vscode.window.onDidChangeActiveTextEditor((editor) => {
      if (editor) decorateEditors([editor]);
    }),
    vscode.workspace.onDidChangeTextDocument((event) => {
      if (!event.contentChanges.length) return;
      decorateEditors(
        vscode.window.visibleTextEditors.filter(
          (editor) => editor.document === event.document,
        ),
      );
    }),
  );

  decorateEditors(vscode.window.visibleTextEditors);
}
