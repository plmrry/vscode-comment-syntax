import * as vscode from "vscode";

async function logTreeSitterProbe(context) {
  const output = vscode.window.createOutputChannel("Comment Syntax");
  context.subscriptions.push(output);

  try {
    const { Language, Parser } = await import("web-tree-sitter");
    await Parser.init();
    output.appendLine("[Tree-sitter] WASM runtime initialized.");

    const language = await Language.load(
      context.asAbsolutePath("node_modules/tree-sitter-c/tree-sitter-c.wasm"),
    );
    const parser = new Parser();
    try {
      parser.setLanguage(language);
      const tree = parser.parse("int main(void) { return 0; }");
      if (!tree) throw new Error("The C parser returned no tree.");

      try {
        const root = tree.rootNode;
        if (root.hasError) throw new Error("The C smoke sample has parse errors.");
        output.appendLine(`[Tree-sitter] C parse succeeded: ${root.toString()}`);
      } finally {
        tree.delete();
      }
    } finally {
      parser.delete();
    }
  } catch (error) {
    output.appendLine(
      `[Tree-sitter] C probe failed: ${error instanceof Error ? error.stack ?? error.message : String(error)}`,
    );
  }
}

export function activate(context) {
  if (context.extensionMode === vscode.ExtensionMode.Development) {
    void logTreeSitterProbe(context);
  }

  const colors = {
    pascal: "editorWarning.foreground",
    ruby: "editorInfo.foreground",
    rust: "editorError.foreground",
    sql: "textLink.foreground",
    yaml: "textLink.activeForeground",
  };
  const decorations = new Map(
    Object.entries(colors).map(([tag, color]) => [
      tag,
      vscode.window.createTextEditorDecorationType({
        color: new vscode.ThemeColor(color),
      }),
    ]),
  );

  function decorate(editor) {
    const { document } = editor;
    if (
      document.languageId !== "javascript" &&
      document.languageId !== "typescript"
    ) {
      return;
    }

    const rangesByTag = new Map();
    const pattern =
      /\/\*\s*(sql|yaml|rust|pascal|ruby)\s*\*\/\s*`((?:\\[\s\S]|[^\\`])*)`/g;

    for (const match of document.getText().matchAll(pattern)) {
      const [, tag, body] = match;
      const prefix = body.match(/^.{1,50}/su)?.[0];
      if (!prefix) continue;

      const start = match.index + match[0].indexOf("`") + 1;
      const range = new vscode.Range(
        document.positionAt(start),
        document.positionAt(start + prefix.length),
      );
      if (!rangesByTag.has(tag)) rangesByTag.set(tag, []);
      rangesByTag.get(tag).push(range);
    }

    for (const [tag, decoration] of decorations) {
      editor.setDecorations(decoration, rangesByTag.get(tag) ?? []);
    }
  }

  function decorateEditors(editors) {
    for (const editor of editors) decorate(editor);
  }

  context.subscriptions.push(
    ...decorations.values(),
    vscode.window.onDidChangeVisibleTextEditors(decorateEditors),
    vscode.window.onDidChangeActiveTextEditor((editor) => {
      if (editor) decorate(editor);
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
