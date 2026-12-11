import assert from "node:assert/strict";
import fs from "node:fs/promises";
import module from "node:module";
import path from "node:path";
import test from "node:test";
import url from "node:url";

test(
  "provides semantic tokens and forwards embedded Rust completions",
  { timeout: 30000 },
  async () => {
    const root = url.fileURLToPath(new URL("../", import.meta.url));
    const documents = [
      {
        languageId: "javascript",
        uri: { fsPath: path.join(root, "test/javascript.js") },
      },
      {
        languageId: "javascript",
        uri: { fsPath: path.join(root, "test/normal/js.js") },
      },
    ];
    const providers = [];
    const completionProviders = new Map();
    const disposable = { dispose() {} };
    const output = [];
    let provideVirtualContent;
    globalThis.testVscode = {
      commands: {
        async executeCommand(command, uri, position) {
          assert.equal(command, "vscode.executeCompletionItemProvider");
          const content = provideVirtualContent(uri);
          assert.equal(
            content.split("\n")[position.line].slice(position.character),
            "summarize(&values);",
          );
          assert.doesNotMatch(content, /const numbers|console\.log/);
          const items = await completionProviders
            .get("rust")
            .provideCompletionItems({ getText: () => content }, position, {
              isCancellationRequested: false,
            });
          return { items };
        },
      },
      CompletionItem: class {
        constructor(label, kind) {
          this.label = label;
          this.kind = kind;
        }
      },
      CompletionItemKind: { Function: 2 },
      languages: {
        registerCompletionItemProvider({ language }, provider) {
          completionProviders.set(language, provider);
          return disposable;
        },
        registerDocumentSemanticTokensProvider(selector, provider, legend) {
          providers.push({ legend, provider, selector });
          return disposable;
        },
      },
      Range: class {
        constructor(start, end) {
          this.start = start;
          this.end = end;
        }
      },
      SemanticTokensBuilder: class {
        constructor(legend) {
          this.legend = legend;
          this.tokens = [];
        }

        push(range, type, modifiers) {
          this.tokens.push({ modifiers, range, type });
        }

        build() {
          return this.tokens;
        }
      },
      SemanticTokensLegend: class {
        constructor(tokenTypes, tokenModifiers = []) {
          this.tokenTypes = tokenTypes;
          this.tokenModifiers = tokenModifiers;
        }
      },
      ThemeColor: class {
        constructor(id) {
          this.id = id;
        }
      },
      Uri: {
        from: ({ scheme, path }) => ({ toString: () => `${scheme}:${path}` }),
      },
      window: {
        createOutputChannel: () => ({
          ...disposable,
          appendLine: (message) => output.push(message),
        }),
        createTextEditorDecorationType: () => disposable,
        onDidChangeActiveTextEditor: () => disposable,
        onDidChangeVisibleTextEditors: () => disposable,
        visibleTextEditors: [],
      },
      workspace: {
        onDidChangeTextDocument: () => disposable,
        openTextDocument: async () => ({ languageId: "rust" }),
        registerTextDocumentContentProvider(_scheme, provider) {
          provideVirtualContent = provider.provideTextDocumentContent;
          return disposable;
        },
      },
    };
    const hooks = module.registerHooks({
      resolve(specifier, context, nextResolve) {
        if (specifier === "vscode") {
          return {
            shortCircuit: true,
            url: "data:text/javascript,export const { CompletionItem, CompletionItemKind, Range, SemanticTokensBuilder, SemanticTokensLegend, ThemeColor, Uri, commands, languages, window, workspace } = globalThis.testVscode;",
          };
        }
        return nextResolve(specifier, context);
      },
    });
    const subscriptions = [];

    try {
      const { activate } = await import("../src/index.mjs");
      activate({
        asAbsolutePath: (file) => path.join(root, file),
        subscriptions,
      });

      const registeredProvider = providers.find(({ selector }) =>
        Array.isArray(selector),
      );
      assert.ok(registeredProvider);
      assert.equal(providers.length, 2);
      assert.deepEqual(
        registeredProvider.selector.map(({ pattern }) => pattern),
        ["**/test/javascript.js", "**/test/normal/js.js"],
      );
      assert.ok(
        registeredProvider.legend.tokenTypes.every((type) =>
          [
            "class",
            "comment",
            "enum",
            "enumMember",
            "function",
            "interface",
            "keyword",
            "macro",
            "method",
            "namespace",
            "number",
            "operator",
            "parameter",
            "property",
            "regexp",
            "string",
            "struct",
            "type",
            "typeParameter",
            "variable",
          ].includes(type),
        ),
      );

      for (const document of documents) {
        const source = await fs.readFile(document.uri.fsPath, "utf8");
        document.version = 1;
        document.getText = () => source;
        document.positionAt = (offset) => {
          const lines = source.slice(0, offset).split(/\r\n|\n|\r/);
          return {
            character: (lines.at(-1) ?? "").length,
            line: lines.length - 1,
          };
        };
        const tokens =
          await registeredProvider.provider.provideDocumentSemanticTokens(
            document,
            { isCancellationRequested: false },
          );

        if (!tokens)
          throw new Error("Semantic token provider returned no tokens.");
        assert.ok(tokens.length > 0);
        assert.ok(tokens.some(({ type }) => type === "keyword"));
        assert.ok(tokens.some(({ type }) => type === "string"));
      }

      const rustDocument = {
        languageId: "javascript",
        uri: { fsPath: path.join(root, "test/simple.js") },
      };
      const rustSource = await fs.readFile(rustDocument.uri.fsPath, "utf8");
      rustDocument.version = 1;
      rustDocument.getText = () => rustSource;
      rustDocument.positionAt = (offset) => {
        const lines = rustSource.slice(0, offset).split(/\r\n|\n|\r/);
        return {
          character: (lines.at(-1) ?? "").length,
          line: lines.length - 1,
        };
      };
      const javascriptProvider = providers.find(
        ({ selector }) => !Array.isArray(selector),
      );
      const rustTokens =
        await javascriptProvider.provider.provideDocumentSemanticTokens(
          rustDocument,
          { isCancellationRequested: false },
        );
      assert.ok(rustTokens);
      assert.ok(rustTokens.some(({ type }) => type === "function"));
      assert.ok(rustTokens.some(({ type }) => type === "macro"));
      assert.ok(rustTokens.some(({ type }) => type === "keyword"));

      rustDocument.offsetAt = ({ character, line }) =>
        rustSource.split("\n").slice(0, line).join("\n").length +
        (line > 0 ? 1 : 0) +
        character;
      const rustCompletion = completionProviders.get("javascript");
      const cancellation = { isCancellationRequested: false };
      const position = rustDocument.positionAt(
        rustSource.indexOf("summarize(&values)"),
      );
      const completions = await rustCompletion.provideCompletionItems(
        rustDocument,
        position,
        cancellation,
      );
      assert.deepEqual(
        completions.map(({ label }) => label),
        ["summarize", "main"],
      );
      assert.equal(
        await rustCompletion.provideCompletionItems(
          rustDocument,
          { character: 6, line: 0 },
          cancellation,
        ),
        undefined,
      );

      assert.ok(
        registeredProvider.selector.every(
          ({ language, scheme }) =>
            language === "javascript" && scheme === "file",
        ),
      );
      assert.equal(
        output.some((message) => message.includes("Failed")),
        false,
      );
    } finally {
      for (const subscription of subscriptions) subscription.dispose();
      hooks.deregister();
      delete globalThis.testVscode;
    }
  },
);
