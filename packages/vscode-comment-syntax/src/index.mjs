/// <reference types="vscode" />

import childProcess from "node:child_process";
import {
  createMessageConnection,
  StreamMessageReader,
  StreamMessageWriter,
} from "../assets/vscode-jsonrpc/lib/node/main.js";
import { hostGrammarMap } from "./maps.mjs";
import vscode from "vscode";

export function activate(context) {
  const serverPath = context.asAbsolutePath("src/embedded-language-server.mjs");
  const server = childProcess.spawn(process.execPath, [serverPath], {
    env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" },
    stdio: ["pipe", "pipe", "pipe"],
  });
  const output = globalThis.window.createOutputChannel("Embedded Languages");
  const connection = createMessageConnection(
    new StreamMessageReader(server.stdout),
    new StreamMessageWriter(server.stdin),
  );
  const documents = new Map();
  let closed = false;

  server.stderr.setEncoding("utf8").on("data", (chunk) => {
    output.append(chunk);
  });
  server.on("error", (error) => {
    output.appendLine(
      `Failed to start embedded language server: ${error.message}`,
    );
  });
  server.on("exit", (code) => {
    if (!closed && code !== 0) {
      output.appendLine(`Embedded language server exited with code ${code}.`);
    }
  });

  connection.listen();
  const initialized = connection.sendRequest("initialize", {
    capabilities: {},
    clientInfo: { name: "Comment Syntax", version: "3.0.0" },
    processId: process.pid,
    rootUri: vscode.workspace.workspaceFolders?.[0]?.uri.toString() ?? null,
  });
  void initialized.then(() => connection.sendNotification("initialized", {}));

  function didOpen(document) {
    if (!Object.hasOwn(hostGrammarMap, document.languageId)) return;
    documents.set(document.uri.toString(), document);
    void initialized.then(() =>
      connection.sendNotification("textDocument/didOpen", {
        textDocument: {
          languageId: document.languageId,
          text: document.getText(),
          uri: document.uri.toString(),
          version: document.version,
        },
      }),
    );
  }

  for (const document of vscode.workspace.textDocuments) didOpen(document);
  context.subscriptions.push(
    output,
    vscode.workspace.onDidOpenTextDocument(didOpen),
    vscode.workspace.onDidChangeTextDocument(({ contentChanges, document }) => {
      if (!contentChanges.length || !documents.has(document.uri.toString()))
        return;
      void initialized.then(() =>
        connection.sendNotification("textDocument/didChange", {
          contentChanges: [{ text: document.getText() }],
          textDocument: {
            uri: document.uri.toString(),
            version: document.version,
          },
        }),
      );
    }),
    vscode.workspace.onDidCloseTextDocument((document) => {
      const uri = document.uri.toString();
      if (!documents.delete(uri)) return;
      void initialized.then(() =>
        connection.sendNotification("textDocument/didClose", {
          textDocument: { uri },
        }),
      );
    }),
    vscode.languages.registerHoverProvider(
      Object.keys(hostGrammarMap).map((language) => ({ language })),
      {
        async provideHover(document, position, token) {
          if (!documents.has(document.uri.toString())) return;
          await initialized;
          const result = await connection.sendRequest(
            "textDocument/hover",
            {
              position: {
                character: position.character,
                line: position.line,
              },
              textDocument: { uri: document.uri.toString() },
            },
            token,
          );
          if (!result) return;
          const range = result.range
            ? new vscode.Range(
                result.range.start.line,
                result.range.start.character,
                result.range.end.line,
                result.range.end.character,
              )
            : undefined;
          return new vscode.Hover(
            new vscode.MarkdownString(result.contents.value),
            range,
          );
        },
      },
    ),
    {
      dispose() {
        closed = true;
        void connection
          .sendRequest("shutdown")
          .catch(() => undefined)
          .finally(() => {
            void connection.sendNotification("exit").finally(() => {
              connection.dispose();
              server.stdin.end();
              if (server.exitCode === null) server.kill();
            });
          });
      },
    },
  );
}
