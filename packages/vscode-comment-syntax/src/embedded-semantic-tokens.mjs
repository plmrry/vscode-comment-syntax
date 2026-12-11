import * as vscode from "vscode";
import { hostGrammarMap } from "./maps.mjs";

const setting = "experimentalInlineSemanticTokens";
const legend = new vscode.SemanticTokensLegend(
  [
    "class",
    "enum",
    "interface",
    "namespace",
    "typeParameter",
    "type",
    "parameter",
    "variable",
    "enumMember",
    "property",
    "function",
    "method",
  ],
  ["async", "declaration", "readonly", "static", "local", "defaultLibrary"],
);

function isEnabled() {
  return (
    vscode.workspace.getConfiguration("commentSyntax").get(setting) === true
  );
}

export function usesInlineSemanticTokens(document) {
  return (
    document.uri.scheme === "file" &&
    Object.hasOwn(hostGrammarMap, document.languageId) &&
    isEnabled()
  );
}

async function readTokens(document) {
  const range = new vscode.Range(
    new vscode.Position(0, 0),
    document.positionAt(document.getText().length),
  );
  const [sourceLegend, tokens] = await Promise.all([
    vscode.commands.executeCommand(
      "vscode.provideDocumentRangeSemanticTokensLegend",
      document.uri,
      range,
    ),
    vscode.commands.executeCommand(
      "vscode.provideDocumentRangeSemanticTokens",
      document.uri,
      range,
    ),
  ]);
  if (!sourceLegend || !tokens) return undefined;
  if (
    !(sourceLegend instanceof vscode.SemanticTokensLegend) ||
    !(tokens instanceof vscode.SemanticTokens)
  )
    throw new Error("VS Code returned an unexpected semantic token response.");

  const result = [];
  let line = 0;
  let character = 0;
  for (let i = 0; i < tokens.data.length; i += 5) {
    const delta = tokens.data[i];
    line += delta;
    character = (delta ? 0 : character) + tokens.data[i + 1];
    const length = tokens.data[i + 2];
    if (!length) continue;
    const type = sourceLegend.tokenTypes[tokens.data[i + 3]];
    const bits = tokens.data[i + 4];
    const modifiers = sourceLegend.tokenModifiers.filter(
      (_, index) => bits & (1 << index),
    );
    if (
      !legend.tokenTypes.includes(type) ||
      modifiers.some((modifier) => !legend.tokenModifiers.includes(modifier))
    )
      throw new Error(
        "The JS/TS provider returned an unsupported token legend.",
      );

    const start = document.offsetAt(new vscode.Position(line, character));
    result.push({ end: start + length, modifiers, start, type });
  }
  return result;
}

export function  registerEmbeddedSemanticTokens(
  context,
  connection,
  initialized,
  output,
) {
  let registration;
  let pending = Promise.resolve();
  const snippets = new Map();

  async function readSnippet(block, current) {
    const result = pending.then(async () => {
      if (!current()) return [];
      let document = snippets.get(block.language);
      if (!document || document.isClosed) {
        document = await vscode.workspace.openTextDocument({
          content: block.body,
          language: block.language,
        });
        snippets.set(block.language, document);
      } else if (document.getText() !== block.body) {
        const edit = new vscode.WorkspaceEdit();
        edit.replace(
          document.uri,
          new vscode.Range(
            new vscode.Position(0, 0),
            document.positionAt(document.getText().length),
          ),
          block.body,
        );
        if (!(await vscode.workspace.applyEdit(edit)))
          throw new Error("Could not update the virtual snippet.");
      }

      if (document.getText() !== block.body)
        throw new Error(
          "The virtual snippet text differs from the host snapshot.",
        );
      const tokens = await readTokens(document);
      if (!tokens)
        throw new Error("No semantic token result for the virtual snippet.");
      return tokens;
    });
    pending = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  function updateRegistration() {
    registration?.dispose();
    registration = undefined;
    if (!isEnabled()) return;

    registration = vscode.languages.registerDocumentSemanticTokensProvider(
      Object.keys(hostGrammarMap).map((language) => ({
        language,
        scheme: "file",
      })),
      {
        async provideDocumentSemanticTokens(document, cancellation) {
          const version = document.version;
          const current = () =>
            !cancellation.isCancellationRequested &&
            !document.isClosed &&
            document.version === version;

          let hostTokens;
          try {
            hostTokens = await readTokens(document);
            if (!current()) return;
            if (!hostTokens)
              throw new Error("No JS/TS host semantic token result.");
          } catch (error) {
            output.appendLine(
              `Could not read host semantic tokens: ${String(error)}`,
            );
            throw error;
          }

          const embeddedTokens = [];
          try {
            await initialized;
            const blocks = await connection.sendRequest(
              "commentSyntax/embeddedBlocks",
              {
                uri: document.uri.toString(),
                version,
              },
            );
            if (!current()) return;
            if (!blocks)
              throw new Error("No embedded block data for the host document.");
            for (const block of blocks) {
              if (!current()) return;
              if (
                block.language !== "javascript" &&
                block.language !== "typescript"
              )
                continue;
              try {
                for (const token of await readSnippet(block, current)) {
                  const start = block.start + token.start;
                  const end = block.start + token.end;
                  if (
                    end > block.end ||
                    block.substitutions.some(
                      (hole) => start < hole.end && end > hole.start,
                    ) ||
                    hostTokens.some(
                      (host) => start < host.end && end > host.start,
                    )
                  )
                    continue;
                  embeddedTokens.push({ ...token, end, start });
                }
              } catch (error) {
                output.appendLine(
                  `Could not read snippet semantic tokens: ${String(error)}`,
                );
              }
            }
          } catch (error) {
            output.appendLine(
              `Could not find snippets for semantic highlighting: ${String(error)}`,
            );
          }
          if (!current()) return;

          const builder = new vscode.SemanticTokensBuilder(legend);
          for (const token of [...hostTokens, ...embeddedTokens].sort(
            (left, right) => left.start - right.start,
          )) {
            builder.push(
              new vscode.Range(
                document.positionAt(token.start),
                document.positionAt(token.end),
              ),
              token.type,
              token.modifiers,
            );
          }
          return builder.build();
        },
      },
      legend,
    );
  }

  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration(`commentSyntax.${setting}`))
        updateRegistration();
    }),
    {
      dispose() {
        registration?.dispose();
        snippets.clear();
      },
    },
  );
  updateRegistration();
}
