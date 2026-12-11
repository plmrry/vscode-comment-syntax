import * as vscode from "vscode";
import { grammarPathsMap, semanticTokenMap, syntaxColorMap } from "./maps.mjs";

/**
 * Registers post-processing parsers for grammars that can contain
 * inline content that uses a different language.
 *
 * Svelte files have Typescript, CSS, and HTML.
 *
 * Markdown files can have almost anything in a fenced code block.
 *
 * @typedef {object} InlineParserOptions
 * @property {(captures: import("web-tree-sitter").QueryCapture[], colors: Map<string, string>, offset: number) => void} addCaptures
 * @property {import("vscode").ExtensionContext} context
 * @property {import("vscode").TextDocument} document
 * @property {import("vscode").OutputChannel} output
 * @property {{ parsers: Map<string, Promise<unknown>>, runtimePromise: Promise<unknown> | undefined }} parserState
 * @property {string} source
 * @property {number} startIndex
 * @property {import("web-tree-sitter").Tree} tree
 * @typedef {(options: InlineParserOptions) => Promise<void>} InlineParser
 * @type {Record<string, InlineParser>}
 */
const inlineParsers = {
  async markdown({
    addCaptures,
    context,
    document,
    output,
    parserState,
    tree,
  }) {
    const inlineNodes = tree.rootNode.descendantsOfType("inline");
    if (inlineNodes.length === 0) return;

    const inline = await getParser(
      "markdownInline",
      context,
      output,
      parserState,
    );
    for (const node of inlineNodes) {
      try {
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
        } finally {
          inlineTree.delete();
        }
      } catch (error) {
        output.appendLine(
          `[Tree-sitter markdownInline] Failed to process ${document.uri.fsPath}: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}`,
        );
      }
    }
  },
  async svelte({
    addCaptures,
    context,
    document,
    output,
    parserState,
    source,
    startIndex,
  }) {
    const inlineParsersToRun = [
      {
        grammar: "typescript",
        pattern:
          /<script\b(?=[^>]*\blang\s*=\s*["']ts["'])[^>]*>([\s\S]*?)<\/script>/gi,
      },
      {
        grammar: "javascript",
        pattern:
          /<script\b(?![^>]*\blang\s*=\s*["']ts["'])[^>]*>([\s\S]*?)<\/script>/gi,
      },
      {
        grammar: "css",
        pattern: /<style\b[^>]*>([\s\S]*?)<\/style>/gi,
      },
    ];

    for (const { grammar, pattern } of inlineParsersToRun) {
      for (const match of source.matchAll(pattern)) {
        const content = match[1];
        const contentStart =
          startIndex + match.index + match[0].indexOf(content);
        try {
          const {
            colorByCapture,
            query,
            tree: inlineTree,
          } = await getParseTree(
            grammar,
            content,
            undefined,
            context,
            output,
            parserState,
            contentStart,
          );
          try {
            addCaptures(query.captures(inlineTree.rootNode), colorByCapture, 0);
          } finally {
            inlineTree.delete();
          }
        } catch (error) {
          output.appendLine(
            `[Tree-sitter ${grammar}] Failed to process ${document.uri.fsPath}: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}`,
          );
        }
      }
    }
  },
};

/**
 * Matches tagged template literals and captures their language tag and content.
 * @type {RegExp}
 */
const pattern =
  /\/\*\s*(?<tag>[\w-]+)\s*\*\/\s*`(?<source>(?:\\[\s\S]|[^\\`])*)`/g;

/**
 * Determines whether a tagged template has no standalone grammar to parse.
 * @param tag - The grammar tag from the template literal comment.
 * @returns Whether the match should be skipped.
 */
function skipMatch(tag) {
  return tag === "markdownInline" || !Object.hasOwn(grammarPathsMap, tag);
}

/**
 * Initializes the syntax highlighter and subscribes it to editor changes.
 * @param context - Extension context used to register resources and listeners.
 */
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
  const legend = new vscode.SemanticTokensLegend(
    [...new Set(Object.values(semanticTokenMap.go).map((token) => token.type))],
    [
      ...new Set(
        Object.values(semanticTokenMap.go).flatMap((token) => token.modifiers),
      ),
    ],
  );
  let semanticProvider;

  function updateSemanticProvider() {
    semanticProvider?.dispose();
    semanticProvider = undefined;
    if (
      !vscode.workspace
        .getConfiguration("commentSyntax")
        .get("goSemanticTokens", false)
    )
      return;

    semanticProvider = vscode.languages.registerDocumentSemanticTokensProvider(
      { language: "javascript" },
      {
        async provideDocumentSemanticTokens(document, cancellationToken) {
          const version = document.version;
          const tokens = [];
          for (const match of document.getText().matchAll(pattern)) {
            if (cancellationToken.isCancellationRequested) return null;
            if (!match.groups)
              throw new Error("Missing tagged template capture groups.");
            const { source, tag } = match.groups;
            if (tag !== "go") continue;

            try {
              const { editorOffset, query, tree } = await getParseTree(
                tag,
                source,
                match,
                context,
                output,
                parserState,
                undefined,
              );
              try {
                if (
                  cancellationToken.isCancellationRequested ||
                  document.version !== version
                )
                  return null;
                for (const { name, node } of query.captures(tree.rootNode)) {
                  const token = semanticTokenMap.go[name];
                  if (!token) continue;

                  const start = document.positionAt(
                    editorOffset(node.startIndex),
                  );
                  const end = document.positionAt(editorOffset(node.endIndex));
                  for (let line = start.line; line <= end.line; line++) {
                    const first = line === start.line ? start.character : 0;
                    const last =
                      line === end.line
                        ? end.character
                        : document.lineAt(line).range.end.character;
                    if (last > first) tokens.push({ first, last, line, token });
                  }
                }
              } finally {
                tree.delete();
              }
            } catch (error) {
              output.appendLine(
                `[Tree-sitter go] Failed to provide semantic tokens for ${document.uri.fsPath}: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}`,
              );
              throw error;
            }
          }

          if (
            cancellationToken.isCancellationRequested ||
            document.version !== version
          )
            return null;
          tokens.sort(
            (a, b) => a.line - b.line || a.first - b.first || a.last - b.last,
          );
          const builder = new vscode.SemanticTokensBuilder(legend);
          let previousLine = -1;
          let previousEnd = 0;
          for (const { first, last, line, token } of tokens) {
            if (line === previousLine && first < previousEnd) continue;
            builder.push(
              new vscode.Range(line, first, line, last),
              token.type,
              token.modifiers,
            );
            previousLine = line;
            previousEnd = last;
          }
          return builder.build();
        },
      },
      legend,
    );
  }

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
    { dispose: () => semanticProvider?.dispose() },
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (!event.affectsConfiguration("commentSyntax.goSemanticTokens")) return;
      updateSemanticProvider();
      decorateEditors(vscode.window.visibleTextEditors);
    }),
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

  updateSemanticProvider();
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
  const useGoSemanticTokens =
    document.languageId === "javascript" &&
    vscode.workspace
      .getConfiguration("commentSyntax")
      .get("goSemanticTokens", false);
  const rangesByColor = new Map();
  for (const color of decorations.keys()) {
    rangesByColor.set(color, []);
  }

  for (const match of document.getText().matchAll(pattern)) {
    const { source, tag } = match.groups;
    if (tag === "go" && useGoSemanticTokens) continue;
    if (skipMatch(tag)) continue;

    try {
      const { colorByCapture, editorOffset, query, tree } = await getParseTree(
        tag,
        source,
        match,
        context,
        output,
        parserState,
        undefined,
      );
      try {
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
        output.appendLine(
          `[Tree-sitter ${tag}] ${document.uri.fsPath}\n${tree.rootNode.toString()}`,
        );
        addCaptures(query.captures(tree.rootNode), colorByCapture, 0);
        if (inlineParsers[tag])
          await inlineParsers[tag]({
            addCaptures,
            context,
            document,
            output,
            parserState,
            source,
            startIndex: match.index + match[0].indexOf("`") + 1,
            tree,
          });
      } finally {
        tree.delete();
      }
    } catch (error) {
      output.appendLine(
        `[Tree-sitter ${tag}] Failed to process ${document.uri.fsPath}: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}`,
      );
    }
  }

  if (
    document.version !== version ||
    (document.languageId === "javascript" &&
      useGoSemanticTokens !==
        vscode.workspace
          .getConfiguration("commentSyntax")
          .get("goSemanticTokens", false))
  )
    return;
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
async function getParseTree(
  grammar,
  source,
  match,
  context,
  output,
  state,
  sourceOffsetOverride,
) {
  const { colorByCapture, parser, query } = await getParser(
    grammar,
    context,
    output,
    state,
  );
  const removedEscapes = [];
  const templateEscapes =
    grammar === "markdown"
      ? /\\`/g
      : ["bash", "javascript", "svelte", "typescript"].includes(grammar)
        ? /\\(?:[\\`]|\$\{)/g
        : undefined;
  const input = templateEscapes
    ? source.replace(templateEscapes, (escape, offset) => {
        removedEscapes.push(offset - removedEscapes.length);
        return escape.slice(1);
      })
    : source;
  const sourceOffset =
    sourceOffsetOverride ?? match.index + match[0].indexOf("`") + 1;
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
      state.runtimePromise ??=
        import("../assets/web-tree-sitter/web-tree-sitter.js").then(
          async (runtime) => {
            await runtime.Parser.init();
            output.appendLine("[Tree-sitter] WASM runtime initialized.");
            return runtime;
          },
        );
      const { Language, Parser, Query } = await state.runtimePromise;
      const language = await Language.load(
        context.asAbsolutePath(grammarPathsMap[grammar]),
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
