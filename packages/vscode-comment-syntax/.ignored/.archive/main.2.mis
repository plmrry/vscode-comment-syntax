import * as vscode from "vscode";

const syntaxColorMap = {
  c: {
    "(call_expression) @call_expression": "terminal.ansiBrightCyan",
    "(field_identifier) @field_identifier": "charts.purple",
    "(for_statement) @for_statement": "charts.orange",
    "(function_definition (storage_class_specifier) @static_storage)":
      "terminal.ansiBrightGreen",
    "(function_definition declarator: (function_declarator declarator: (identifier) @function_name))":
      "terminal.ansiBrightYellow",
    "(number_literal) @number_literal": "terminal.ansiBrightMagenta",
    "(parameter_declaration declarator: (identifier) @parameter_name)":
      "terminal.ansiBrightBlue",
    "(parameter_declaration declarator: (pointer_declarator declarator: (identifier) @pointer_parameter_name))":
      "terminal.ansiBrightBlue",
    "(parameter_declaration type: (type_identifier) @parameter_type)":
      "terminal.ansiBrightBlue",
    "(preproc_include) @preproc_include": "textLink.foreground",
    "(primitive_type) @primitive_type": "terminal.ansiBrightGreen",
    "(return_statement) @return_statement": "terminal.ansiBrightRed",
    "(string_literal) @string_literal": "charts.green",
    "(struct_specifier) @struct_specifier": "charts.blue",
    "(system_lib_string) @system_lib_string": "terminal.ansiCyan",
    "(type_definition) @type_definition": "charts.yellow",
  },
};

export function activate(context) {
  const output = vscode.window.createOutputChannel("Paul's Syntax Highlighter");
  context.subscriptions.push(output);

  let parserPromise;
  function getParser() {
    parserPromise ??= (async () => {
      const { Language, Parser, Query } = await import("web-tree-sitter");
      await Parser.init();
      output.appendLine("[Tree-sitter] WASM runtime initialized.");
      const language = await Language.load(
        context.asAbsolutePath("node_modules/tree-sitter-c/tree-sitter-c.wasm"),
      );
      const parser = new Parser();
      parser.setLanguage(language);
      const languageQueries = syntaxColorMap.c;
      const queryCaptures = new Map();
      for (const [source, color] of Object.entries(languageQueries)) {
        for (const [, name] of source.matchAll(/@([\w-]+)/g)) {
          queryCaptures.set(name, { color, source });
        }
      }
      const query = new Query(
        language,
        [...queryCaptures.values()].map(({ source }) => source).join("\n"),
      );
      context.subscriptions.push({
        dispose: () => {
          query.delete();
          parser.delete();
        },
      });
      return { parser, query, queryCaptures };
    })();

    return parserPromise;
  }

  const cQueryColors = syntaxColorMap.c;
  const decorations = new Map(
    Object.entries(cQueryColors).map(([selector, color]) => [
      selector,
      vscode.window.createTextEditorDecorationType({
        color: new vscode.ThemeColor(color),
      }),
    ]),
  );
  context.subscriptions.push(...decorations.values());

  async function decorate(editor) {
    const { document } = editor;
    if (
      document.languageId !== "javascript" &&
      document.languageId !== "typescript" &&
      document.languageId !== "javascriptreact" &&
      document.languageId !== "typescriptreact"
    ) {
      return;
    }

    const pattern = /\/\*\s*c\s*\*\/\s*`(?<source>(?:\\[\s\S]|[^\\`])*)`/g;
    const matches = [...document.getText().matchAll(pattern)];
    const rangesByCapture = new Map();
    for (const selector of decorations.keys()) {
      rangesByCapture.set(selector, []);
    }

    if (matches.length === 0) {
      for (const [key, decoration] of decorations) {
        editor.setDecorations(decoration, rangesByCapture.get(key));
      }
      return;
    }

    const { parser, query, queryCaptures } = await getParser();
    for (const match of matches) {
      const { source } = match.groups;
      const tree = parser.parse(source);
      if (!tree) throw new Error("The C parser returned no syntax tree.");

      try {
        output.appendLine(
          `[Tree-sitter C] ${document.uri.fsPath}\n${tree.rootNode.toString()}`,
        );
        const encodedSource = new TextEncoder().encode(source);
        const sourceOffset = match.index + match[0].indexOf("`") + 1;
        for (const capture of query.captures(tree.rootNode)) {
          const captureConfig = queryCaptures.get(capture.name);
          if (!captureConfig) continue;
          const targetRanges = rangesByCapture.get(captureConfig.source);
          if (!targetRanges) continue;

          const start =
            sourceOffset +
            new TextDecoder().decode(
              encodedSource.slice(0, capture.node.startIndex),
            ).length;
          const end =
            sourceOffset +
            new TextDecoder().decode(
              encodedSource.slice(0, capture.node.endIndex),
            ).length;
          targetRanges.push(
            new vscode.Range(
              document.positionAt(start),
              document.positionAt(end),
            ),
          );
        }
      } finally {
        tree.delete();
      }
    }

    for (const [selector, decoration] of decorations) {
      editor.setDecorations(decoration, rangesByCapture.get(selector));
    }
  }

  function decorateEditors(editors) {
    for (const editor of editors) {
      void decorate(editor).catch((error) => {
        output.appendLine(
          `[Tree-sitter] Failed to parse C template: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}`,
        );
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
