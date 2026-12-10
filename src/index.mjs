import * as vscode from "vscode";

export function activate(context) {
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
