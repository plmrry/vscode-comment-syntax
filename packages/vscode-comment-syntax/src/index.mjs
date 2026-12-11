import childProcess from "node:child_process";
import * as vscode from "vscode";
import {
  createMessageConnection,
  StreamMessageReader,
  StreamMessageWriter,
} from "vscode-jsonrpc/node";
import { registerEmbeddedHighlighting } from "./embedded-highlighting.mjs";
import { registerEmbeddedSemanticTokens } from "./embedded-semantic-tokens.mjs";
import { hostGrammarMap } from "./maps.mjs";

export function activate(context) {
  const serverPath = context.asAbsolutePath("src/embedded-language-server.mjs");
  const server = childProcess.spawn(process.execPath, [serverPath], {
    env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" },
    stdio: ["pipe", "pipe", "pipe"],
  });
  const output = vscode.window.createOutputChannel("Embedded Languages");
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
  registerEmbeddedSemanticTokens(context, connection, initialized, output);
  registerEmbeddedHighlighting(context, connection, initialized, output);
  context.subscriptions.push(
    output,
    vscode.commands.registerCommand(
      "commentSyntax.openSnippetPreview",
      async () => {
        const editor = vscode.window.activeTextEditor;
        if (
          !editor ||
          !Object.hasOwn(hostGrammarMap, editor.document.languageId)
        ) {
          await vscode.window.showInformationMessage(
            "Open a JavaScript or TypeScript editor to preview a tagged template.",
          );
          return;
        }

        const { document } = editor;
        const uri = document.uri.toString();
        const version = document.version;
        const offset = document.offsetAt(editor.selection.active);

        try {
          await initialized;
          const blocks = await connection.sendRequest(
            "commentSyntax/embeddedBlocks",
            {
              uri,
              version,
            },
          );
          if (document.isClosed || document.version !== version) {
            await vscode.window.showInformationMessage(
              "The source changed. Run Open Snippet Preview again.",
            );
            return;
          }
          if (!blocks)
            throw new Error("No embedded block data for the source document.");

          const block = blocks.findLast(
            ({ end, start, substitutions }) =>
              start - 1 <= offset &&
              offset <= end &&
              !substitutions.some(
                (hole) => hole.start <= offset && offset < hole.end,
              ),
          );
          if (!block) {
            await vscode.window.showInformationMessage(
              "Place the cursor inside a comment-tagged template, outside its interpolations.",
            );
            return;
          }

          const scope = `meta.embedded.block.${block.language}`;
          let language;
          for (const grammar of context.extension.packageJSON.contributes
            .grammars) {
            if (Object.hasOwn(grammar.embeddedLanguages ?? {}, scope)) {
              language = grammar.embeddedLanguages[scope];
              break;
            }
          }
          if (typeof language !== "string")
            throw new Error(
              `No editor language is mapped for ${block.language}.`,
            );
          if (!(await vscode.languages.getLanguages()).includes(language)) {
            await vscode.window.showWarningMessage(
              `Install a VS Code language extension for ${language} to preview this snippet.`,
            );
            return;
          }
          const preview = await vscode.workspace.openTextDocument({
            content: block.body,
            language,
          });
          await vscode.window.showTextDocument(
            preview,
            vscode.ViewColumn.Beside,
          );
        } catch (error) {
          output.appendLine(`Could not open snippet preview: ${String(error)}`);
          await vscode.window.showErrorMessage(
            "Could not open snippet preview. See the Embedded Languages output channel.",
          );
        }
      },
    ),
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
          if (
            !vscode.workspace
              .getConfiguration("commentSyntax", document)
              .get("syntaxHover", false)
          )
            return;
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
