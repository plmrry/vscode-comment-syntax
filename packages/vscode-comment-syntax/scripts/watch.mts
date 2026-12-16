import * as vscode from "vscode";

const watcher = vscode.workspace.createFileSystemWatcher(
  new vscode.RelativePattern(`${ }`, "**/*.cjs"),
);

watcher.onDidChange(({ scheme, path }) => {
  console.info(`${scheme} ${path} changed. Reloading VSCode...`);
''
  vscode.commands.executeCommand("workbench.action.reloadWindow");
});

