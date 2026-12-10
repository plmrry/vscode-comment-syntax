import * as vscode from "vscode";

const baseColorMap = {
  chartsBlue: "charts.blue",
  chartsGreen: "charts.green",
  chartsOrange: "charts.orange",
  chartsPurple: "charts.purple",
  chartsRed: "charts.red",
  chartsYellow: "charts.yellow",
  terminalAnsiBlue: "terminal.ansiBlue",
  terminalAnsiBrightBlue: "terminal.ansiBrightBlue",
  terminalAnsiBrightCyan: "terminal.ansiBrightCyan",
  terminalAnsiBrightGreen: "terminal.ansiBrightGreen",
  terminalAnsiBrightMagenta: "terminal.ansiBrightMagenta",
  terminalAnsiBrightRed: "terminal.ansiBrightRed",
  terminalAnsiBrightYellow: "terminal.ansiBrightYellow",
  terminalAnsiCyan: "terminal.ansiCyan",
  terminalAnsiGreen: "terminal.ansiGreen",
  terminalAnsiMagenta: "terminal.ansiMagenta",
  terminalAnsiRed: "terminal.ansiRed",
  terminalAnsiYellow: "terminal.ansiYellow",
  textLinkActiveForeground: "textLink.activeForeground",
  textLinkForeground: "textLink.foreground",
};

const syntaxColorMap = {
  c: {
    "(call_expression) @call_expression": baseColorMap.terminalAnsiBrightCyan,
    "(field_identifier) @field_identifier": baseColorMap.chartsPurple,
    "(for_statement) @for_statement": baseColorMap.chartsOrange,
    "(function_definition (storage_class_specifier) @static_storage)":
      baseColorMap.terminalAnsiBrightGreen,
    "(function_definition declarator: (function_declarator declarator: (identifier) @function_name))":
      baseColorMap.terminalAnsiBrightYellow,
    "(number_literal) @number_literal": baseColorMap.terminalAnsiBrightMagenta,
    "(parameter_declaration declarator: (identifier) @parameter_name)":
      baseColorMap.terminalAnsiBrightBlue,
    "(parameter_declaration declarator: (pointer_declarator declarator: (identifier) @pointer_parameter_name))":
      baseColorMap.terminalAnsiBrightBlue,
    "(parameter_declaration type: (type_identifier) @parameter_type)":
      baseColorMap.terminalAnsiBrightBlue,
    "(preproc_include) @preproc_include": baseColorMap.textLinkForeground,
    "(primitive_type) @primitive_type": baseColorMap.terminalAnsiBrightGreen,
    "(return_statement) @return_statement": baseColorMap.terminalAnsiBrightRed,
    "(string_literal) @string_literal": baseColorMap.chartsGreen,
    "(struct_specifier) @struct_specifier": baseColorMap.chartsBlue,
    "(system_lib_string) @system_lib_string": baseColorMap.terminalAnsiCyan,
    "(type_definition) @type_definition": baseColorMap.chartsYellow,
  },
  markdown: {
    "[(atx_heading) (setext_heading)] @heading":
      baseColorMap.terminalAnsiBrightYellow,
    "[(block_quote_marker) (list_marker_dot) (list_marker_minus) (list_marker_parenthesis) (list_marker_plus) (list_marker_star)] @marker":
      baseColorMap.chartsOrange,
    "[(code_fence_content) (indented_code_block)] @code":
      baseColorMap.chartsGreen,
    "[(fenced_code_block_delimiter) (info_string)] @fence":
      baseColorMap.chartsPurple,
  },
  markdownInline: {
    "(code_span) @code": baseColorMap.chartsGreen,
    "(emphasis) @emphasis": baseColorMap.chartsOrange,
    "(link_destination) @destination": baseColorMap.terminalAnsiBrightCyan,
    "(link_text) @link": baseColorMap.textLinkForeground,
    "(strong_emphasis) @strong": baseColorMap.terminalAnsiBrightMagenta,
  },
};

const grammarPaths = {
  c: "node_modules/tree-sitter-c/tree-sitter-c.wasm",
  markdown: "assets/markdown/tree-sitter-markdown.wasm",
  markdownInline: "assets/markdown/tree-sitter-markdown_inline.wasm",
};

export function activate(context) {
  const output = vscode.window.createOutputChannel("Paul's Syntax Highlighter");
  context.subscriptions.push(output);

  const decorations = new Map(
    [...new Set(Object.values(syntaxColorMap).flatMap(Object.values))].map(
      (color) => [
        color,
        vscode.window.createTextEditorDecorationType({
          color: new vscode.ThemeColor(color),
        }),
      ],
    ),
  );
  context.subscriptions.push(...decorations.values());

  const parserState = { parsers: new Map(), runtimePromise: undefined };

  function decorateEditors(editors) {
    for (const editor of editors) {
      void decorate(editor, context, output, parserState, decorations).catch(
        (error) => {
          output.appendLine(
            `[Tree-sitter] Failed to highlight ${editor.document.uri.fsPath}: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}`,
          );
        },
      );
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

/**
 * Parses tagged template literals and applies decorations for their syntax captures.
 * @param editor - The text editor containing tagged template literals.
 * @param context - Extension context used to resolve grammar files and cache resources.
 * @param output - Output channel for parser trees and errors.
 * @param parserState - Shared Tree-sitter runtime and parser cache.
 * @param decorations - Decorations keyed by their VS Code theme color IDs.
 * @returns A promise that resolves after syntax decorations are applied.
 */
async function decorate(editor, context, output, parserState, decorations) {
  const { document } = editor;
  if (
    document.languageId !== "javascript" &&
    document.languageId !== "typescript" &&
    document.languageId !== "javascriptreact" &&
    document.languageId !== "typescriptreact"
  ) {
    return;
  }

  const version = document.version;
  const pattern =
    /\/\*\s*(?<tag>[\w-]+)\s*\*\/\s*`(?<source>(?:\\[\s\S]|[^\\`])*)`/g;
  const rangesByColor = new Map();
  for (const color of decorations.keys()) {
    rangesByColor.set(color, []);
  }

  for (const match of document.getText().matchAll(pattern)) {
    const { source, tag } = match.groups;
    if (tag === "markdownInline" || !Object.hasOwn(grammarPaths, tag)) continue;

    const { colorByCapture, editorOffset, query, tree } = await getParseTree(
      tag,
      source,
      match,
      context,
      output,
      parserState,
    );
    const addCaptures = (captures, colors, offset) => {
      for (const { name, node } of captures) {
        const color = colors.get(name);
        if (!color || node.startIndex === node.endIndex) continue;
        rangesByColor
          .get(color)
          .push(
            new vscode.Range(
              document.positionAt(editorOffset(offset + node.startIndex)),
              document.positionAt(editorOffset(offset + node.endIndex)),
            ),
          );
      }
    };
    try {
      output.appendLine(
        `[Tree-sitter ${tag}] ${document.uri.fsPath}\n${tree.rootNode.toString()}`,
      );
      addCaptures(query.captures(tree.rootNode), colorByCapture, 0);
      if (tag === "markdown") {
        const inlineNodes = tree.rootNode.descendantsOfType("inline");
        if (inlineNodes.length === 0) continue;

        const inline = await getParser(
          "markdownInline",
          context,
          output,
          parserState,
        );
        for (const node of inlineNodes) {
          const inlineTree = inline.parser.parse(node.text);
          if (!inlineTree)
            throw new Error(
              "The Markdown inline parser returned no syntax tree.",
            );
          try {
            addCaptures(
              inline.query.captures(inlineTree.rootNode),
              inline.colorByCapture,
              node.startIndex,
            );
          } catch (error) {
            output.appendLine(
              `[Tree-sitter markdownInline] Failed to process ${document.uri.fsPath}: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}`,
            );
          } finally {
            inlineTree.delete();
          }
        }
      }
    } catch (error) {
      output.appendLine(
        `[Tree-sitter ${tag}] Failed to process ${document.uri.fsPath}: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}`,
      );
    } finally {
      tree.delete();
    }
  }

  if (document.version !== version) return;
  for (const [color, decoration] of decorations) {
    editor.setDecorations(decoration, rangesByColor.get(color));
  }
}

/**
 * Parses a tagged template literal with its language's cached Tree-sitter parser.
 * @param grammar - Grammar key used to select its WASM module and queries.
 * @param source - Raw template literal content to parse.
 * @param match - Regex match containing the template literal's document offset.
 * @param context - Extension context used to resolve the grammar module path.
 * @param output - Output channel for parser initialization messages.
 * @param state - Shared Tree-sitter runtime and per-grammar parser cache.
 * @returns The syntax tree, query, capture colors, and source-to-editor offset mapper.
 */
async function getParseTree(grammar, source, match, context, output, state) {
  const { colorByCapture, parser, query } = await getParser(
    grammar,
    context,
    output,
    state,
  );
  const removedEscapes = [];
  const input =
    grammar === "markdown"
      ? source.replace(/\\`/g, (_escape, offset) => {
          removedEscapes.push(offset - removedEscapes.length);
          return "`";
        })
      : source;
  const sourceOffset = match.index + match[0].indexOf("`") + 1;
  const editorOffset = (offset) => {
    let result = sourceOffset + offset;
    for (const escape of removedEscapes) {
      if (escape >= offset) break;
      result++;
    }
    return result;
  };
  const tree = parser.parse(input);
  if (!tree) throw new Error(`The ${grammar} parser returned no syntax tree.`);

  return { colorByCapture, editorOffset, query, tree };
}

/**
 * Lazily creates and caches a Tree-sitter parser and query for a grammar.
 * @param grammar - Grammar key used to select its WASM module and queries.
 * @param context - Extension context used to resolve the grammar module path.
 * @param output - Output channel for runtime initialization messages.
 * @param state - Shared runtime and per-grammar parser cache.
 * @returns The cached parser, query, and capture-color mapping.
 */
function getParser(grammar, context, output, state) {
  if (!state.parsers.has(grammar)) {
    const parserPromise = (async () => {
      state.runtimePromise ??= import("web-tree-sitter").then(
        async (runtime) => {
          await runtime.Parser.init();
          output.appendLine("[Tree-sitter] WASM runtime initialized.");
          return runtime;
        },
      );
      const { Language, Parser, Query } = await state.runtimePromise;
      const language = await Language.load(
        context.asAbsolutePath(grammarPaths[grammar]),
      );
      const selectors = Object.keys(syntaxColorMap[grammar]);
      const query = new Query(language, selectors.join("\n"));
      const colorByCapture = new Map();
      for (const [selector, color] of Object.entries(syntaxColorMap[grammar])) {
        for (const [, name] of selector.matchAll(/@([\w-]+)/g)) {
          colorByCapture.set(name, color);
        }
      }
      const parser = new Parser();
      context.subscriptions.push({
        dispose: () => {
          query.delete();
          parser.delete();
        },
      });
      parser.setLanguage(language);
      return { colorByCapture, parser, query };
    })();
    state.parsers.set(grammar, parserPromise);
  }

  return state.parsers.get(grammar);
}
