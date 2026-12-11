import assert from "node:assert/strict";
import module from "node:module";
import path from "node:path";
import test from "node:test";
import timers from "node:timers/promises";
import url from "node:url";
import { syntaxColorMap } from "../src/maps.mjs";

test(
  "continues highlighting after a grammar fails",
  { timeout: 10000 },
  async () => {
    const source = [
      "const first = /* sql */ `SELECT first FROM users`;",
      "const broken = /* c */ `int value = 1;`;",
      'const component = /* svelte */ `<script lang="ts">const broken: string = "x";</script><script>const working = 42;</script><style>.working { color: red; }</style>`;',
      "const last = /* sql */ `SELECT last FROM users`;",
    ].join("\n");
    const logs = [];
    const ranges = [];
    const requestedPaths = [];
    const count = new Set(Object.values(syntaxColorMap).flatMap(Object.values))
      .size;
    let applied = 0;
    const document = {
      getText: () => source,
      languageId: "javascript",
      positionAt: (offset) => offset,
      uri: { fsPath: "/test/failure-isolation.ts" },
      version: 1,
    };
    const editor = {
      document,
      setDecorations: (_decoration, nextRanges) => {
        ranges.push(...nextRanges);
        applied++;
      },
    };
    const disposable = { dispose() {} };
    globalThis.testVscode = {
      Range: class {
        constructor(start, end) {
          this.start = start;
          this.end = end;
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
      window: {
        createOutputChannel: () => ({
          ...disposable,
          appendLine: (message) => logs.push(message),
        }),
        createTextEditorDecorationType: () => disposable,
        onDidChangeActiveTextEditor: () => disposable,
        onDidChangeVisibleTextEditors: () => disposable,
        visibleTextEditors: [editor],
      },
      languages: {
        registerCompletionItemProvider: () => disposable,
        registerDocumentSemanticTokensProvider: () => disposable,
      },
      workspace: {
        onDidChangeTextDocument: () => disposable,
        registerTextDocumentContentProvider: () => disposable,
      },
    };
    const hooks = module.registerHooks({
      resolve(specifier, context, nextResolve) {
        if (specifier === "vscode") {
          return {
            shortCircuit: true,
            url: "data:text/javascript,export const { Range, SemanticTokensLegend, ThemeColor, languages, window, workspace } = globalThis.testVscode;",
          };
        }
        return nextResolve(specifier, context);
      },
    });
    const root = url.fileURLToPath(new URL("../", import.meta.url));
    const subscriptions = [];
    try {
      const { activate } = await import("../src/index.mjs");
      activate({
        asAbsolutePath: (file) => {
          requestedPaths.push(file);
          return file === "assets/c/tree-sitter-c.wasm" ||
            file === "assets/typescript/tree-sitter-typescript.wasm"
            ? path.join(root, "missing", file)
            : path.join(root, file);
        },
        subscriptions,
      });
      while (applied < count) await timers.setTimeout(10);
      const highlighted = ranges.map((range) =>
        source.slice(range.start, range.end),
      );
      assert.ok(highlighted.includes("first"));
      assert.ok(highlighted.includes("last"));
      assert.ok(
        requestedPaths.includes(
          "assets/javascript/tree-sitter-javascript.wasm",
        ),
      );
      assert.ok(requestedPaths.includes("assets/css/tree-sitter-css.wasm"));
      assert.ok(
        !logs.some((line) => line.includes("[Tree-sitter javascript] Failed")),
      );
      assert.ok(
        !logs.some((line) => line.includes("[Tree-sitter css] Failed")),
      );
      assert.ok(logs.some((line) => line.includes("[Tree-sitter c] Failed")));
      assert.ok(
        logs.some((line) => line.includes("[Tree-sitter typescript] Failed")),
      );
    } finally {
      for (const subscription of subscriptions) subscription.dispose();
      hooks.deregister();
      delete globalThis.testVscode;
    }
  },
);
