import * as vscode from "vscode";

export function activate(context) {
  const decoration = vscode.window.createTextEditorDecorationType({
    color: "red",
  });

  context.subscriptions.push(
    decoration,
    vscode.commands.registerCommand("comment-syntax.enable", () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) return;

      const textLength = Math.min(100, editor.document.getText().length);
      const end = editor.document.positionAt(textLength);
      const ranges =
        textLength > 0 ? [new vscode.Range(0, 0, end.line, end.character)] : [];
      editor.setDecorations(decoration, ranges);
    }),
  );
}
