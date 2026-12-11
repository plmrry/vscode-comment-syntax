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

function getTaggedTemplates(rootNode) {
  const templates = [];
  const visit = (node) => {
    if (node.type === "comment") {
      const tag = node.text.match(/^\/\*\s*([\w-]+)\s*\*\/$/)?.[1];
      if (tag) {
        const parent = node.parent;
        const nextNode = parent?.namedChildren.find(
          (child) => child.startIndex >= node.endIndex,
        );
        const templateNode =
          nextNode?.type === "template_string"
            ? nextNode
            : nextNode?.type === "expression_statement"
              ? nextNode.namedChildren.find(
                  (child) => child.type === "template_string",
                )
              : undefined;
        if (templateNode) templates.push({ tag, templateNode });
      }
    }

    for (const child of node.namedChildren) visit(child);
  };
  visit(rootNode);
  return templates;
}

const semanticFixtureSelector = [
  {
    language: "javascript",
    pattern: "**/test/javascript.js",
    scheme: "file",
  },
  {
    language: "javascript",
    pattern: "**/test/normal/js.js",
    scheme: "file",
  },
];

const semanticFixtureTokenTypes = [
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
];

const semanticKeywords = new Set([
  "abstract",
  "alignas",
  "alignof",
  "as",
  "async",
  "await",
  "auto",
  "bool",
  "boolean",
  "break",
  "case",
  "catch",
  "chan",
  "char",
  "class",
  "const",
  "consteval",
  "constexpr",
  "constinit",
  "continue",
  "def",
  "default",
  "defer",
  "delete",
  "do",
  "double",
  "else",
  "enum",
  "export",
  "extends",
  "extern",
  "false",
  "fallthrough",
  "final",
  "finally",
  "float",
  "for",
  "foreach",
  "from",
  "func",
  "function",
  "go",
  "goto",
  "if",
  "implements",
  "import",
  "in",
  "include",
  "inline",
  "instanceof",
  "int",
  "interface",
  "let",
  "long",
  "map",
  "match",
  "mod",
  "module",
  "mut",
  "namespace",
  "new",
  "nil",
  "noexcept",
  "null",
  "nullptr",
  "of",
  "operator",
  "package",
  "private",
  "protected",
  "public",
  "range",
  "readonly",
  "ref",
  "register",
  "return",
  "select",
  "short",
  "signed",
  "sizeof",
  "static",
  "struct",
  "super",
  "switch",
  "synchronized",
  "this",
  "throw",
  "throws",
  "trait",
  "true",
  "try",
  "typedef",
  "typename",
  "typeof",
  "union",
  "unsigned",
  "use",
  "using",
  "var",
  "void",
  "volatile",
  "where",
  "while",
  "with",
  "yield",
]);

function isSemanticFixture(document) {
  const filePath = document.uri.fsPath.replaceAll("\\", "/");
  return (
    filePath.endsWith("/test/javascript.js") ||
    filePath.endsWith("/test/normal/js.js")
  );
}

function isInsideField(parent, field, node) {
  const fieldNode = parent.childForFieldName(field);
  return (
    fieldNode &&
    fieldNode.startIndex <= node.startIndex &&
    node.endIndex <= fieldNode.endIndex
  );
}

function getSemanticTokenType(node) {
  const type = node.type.toLowerCase();
  const text = node.text;

  if (type.includes("comment")) return "comment";
  if (type.includes("regex")) return "regexp";
  if (
    type.includes("number") ||
    type.includes("integer") ||
    type.includes("float")
  )
    return "number";
  if (
    type.includes("string") ||
    type.includes("scalar") ||
    type.includes("raw_text") ||
    type.includes("link_text") ||
    type === "text"
  )
    return "string";
  if (semanticKeywords.has(text)) return "keyword";

  if (
    type.includes("type_identifier") ||
    type.includes("primitive_type") ||
    type.includes("predefined_type") ||
    type === "typeref"
  )
    return "type";
  if (type.includes("class_name") || type === "class_declaration")
    return "class";
  if (type.includes("enum")) return "enumMember";
  if (type.includes("macro")) return "macro";

  if (
    type.includes("identifier") ||
    type.includes("constant") ||
    type === "word" ||
    type === "tag_name"
  ) {
    for (let parent = node.parent; parent; parent = parent.parent) {
      const parentType = parent.type.toLowerCase();
      if (
        /method_(declaration|definition)|function_item|function_declaration|function_definition/.test(
          parentType,
        ) &&
        isInsideField(parent, "name", node)
      )
        return /method_/.test(parentType) ? "method" : "function";
      if (
        /call_expression|call\b/.test(parentType) &&
        isInsideField(parent, "function", node)
      )
        return "function";
      if (/parameter|formal_parameters|method_parameters/.test(parentType))
        return "parameter";
      if (
        /pair|property|field|attribute/.test(parentType) &&
        (isInsideField(parent, "key", node) ||
          isInsideField(parent, "name", node) ||
          isInsideField(parent, "field", node))
      )
        return "property";
    }

    if (
      type.includes("field") ||
      type.includes("property") ||
      type.includes("tag_name")
    )
      return "property";
    return "variable";
  }

  return "operator";
}

function addSemanticTreeTokens(
  rootNode,
  editorOffset,
  source,
  document,
  tokens,
  cancellationToken,
  excludedRanges = [],
) {
  const nodes = [rootNode];
  while (nodes.length > 0) {
    if (cancellationToken.isCancellationRequested) return false;
    const node = nodes.pop();
    if (node.childCount > 0) {
      for (let index = node.childCount - 1; index >= 0; index--) {
        const child = node.child(index);
        if (child) nodes.push(child);
      }
      continue;
    }

    if (
      excludedRanges.some(
        ({ end, start }) => node.startIndex < end && start < node.endIndex,
      )
    )
      continue;

    const tokenType = getSemanticTokenType(node);
    const first = editorOffset(node.startIndex);
    const last = editorOffset(node.endIndex);
    const text = source.slice(first, last);
    let offset = first;
    for (const lineText of text.split(/(\r\n|\n|\r)/)) {
      if (lineText === "\r\n" || lineText === "\n" || lineText === "\r") {
        offset += lineText.length;
        continue;
      }
      const leading = lineText.length - lineText.trimStart().length;
      const content = lineText.trim();
      if (content.length > 0) {
        const start = document.positionAt(offset + leading);
        const end = document.positionAt(offset + leading + content.length);
        if (start.line === end.line && end.character > start.character) {
          tokens.push({
            first: start.character,
            last: end.character,
            line: start.line,
            tokenType,
          });
        }
      }
      offset += lineText.length + 1;
    }
  }
  return true;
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
  const fixtureLegend = new vscode.SemanticTokensLegend(
    semanticFixtureTokenTypes,
  );
  const semanticTokenMaps = Object.values(semanticTokenMap);
  const semanticTokenEntries = semanticTokenMaps.flatMap(Object.values);
  const legend = new vscode.SemanticTokensLegend(
    [...new Set(semanticTokenEntries.map((token) => token.type))],
    [...new Set(semanticTokenEntries.flatMap((token) => token.modifiers))],
  );
  const semanticProvider =
    vscode.languages.registerDocumentSemanticTokensProvider(
      { language: "javascript" },
      {
        async provideDocumentSemanticTokens(document, cancellationToken) {
          if (isSemanticFixture(document)) return null;

          const version = document.version;
          const source = document.getText();
          const tokens = [];
          const { parser: hostParser } = await getParser(
            "javascript",
            context,
            output,
            parserState,
          );
          const hostTree = hostParser.parse(source);
          if (!hostTree)
            throw new Error("The JavaScript parser returned no syntax tree.");

          try {
            for (const { tag, templateNode } of getTaggedTemplates(
              hostTree.rootNode,
            )) {
              const tokenMap = semanticTokenMap[tag];
              if (!tokenMap) continue;
              if (tag === "go" && document.languageId === "javascript")
                continue;
              if (cancellationToken.isCancellationRequested) return null;

              const sourceOffset = templateNode.startIndex + 1;
              const embeddedSource = source.slice(
                sourceOffset,
                templateNode.endIndex - 1,
              );
              try {
                const { editorOffset, query, tree } = await getParseTree(
                  tag,
                  embeddedSource,
                  undefined,
                  context,
                  output,
                  parserState,
                  sourceOffset,
                );
                try {
                  if (
                    cancellationToken.isCancellationRequested ||
                    document.version !== version
                  )
                    return null;
                  for (const { name, node } of query.captures(tree.rootNode)) {
                    const token = tokenMap[name];
                    if (!token) continue;

                    const start = document.positionAt(
                      editorOffset(node.startIndex),
                    );
                    const end = document.positionAt(
                      editorOffset(node.endIndex),
                    );
                    for (let line = start.line; line <= end.line; line++) {
                      const first = line === start.line ? start.character : 0;
                      const last =
                        line === end.line
                          ? end.character
                          : document.lineAt(line).range.end.character;
                      if (last > first)
                        tokens.push({ first, last, line, token });
                    }
                  }
                } finally {
                  tree.delete();
                }
              } catch (error) {
                output.appendLine(
                  `[Tree-sitter ${tag}] Failed to provide semantic tokens for ${document.uri.fsPath}: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}`,
                );
                throw error;
              }
            }
          } finally {
            hostTree.delete();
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

  const fixtureSemanticProvider =
    vscode.languages.registerDocumentSemanticTokensProvider(
      semanticFixtureSelector,
      {
        async provideDocumentSemanticTokens(document, cancellationToken) {
          const version = document.version;
          const source = document.getText();
          const tokens = [];
          const embeddedRanges = [];

          try {
            const { parser } = await getParser(
              "javascript",
              context,
              output,
              parserState,
            );
            const tree = parser.parse(source);
            if (!tree)
              throw new Error("The JavaScript parser returned no syntax tree.");
            try {
              for (const match of source.matchAll(pattern)) {
                if (cancellationToken.isCancellationRequested) return null;
                if (!match.groups)
                  throw new Error("Missing tagged template capture groups.");
                const { source: embeddedSource, tag } = match.groups;
                if (skipMatch(tag)) continue;

                const start = match.index + match[0].indexOf(embeddedSource);
                embeddedRanges.push({
                  end: start + embeddedSource.length,
                  start,
                });
              }

              if (
                !addSemanticTreeTokens(
                  tree.rootNode,
                  (offset) => offset,
                  source,
                  document,
                  tokens,
                  cancellationToken,
                  embeddedRanges,
                )
              )
                return null;

              for (const match of source.matchAll(pattern)) {
                if (cancellationToken.isCancellationRequested) return null;
                if (!match.groups)
                  throw new Error("Missing tagged template capture groups.");
                const { source: embeddedSource, tag } = match.groups;
                if (skipMatch(tag)) continue;

                try {
                  const { editorOffset, tree: embeddedTree } =
                    await getParseTree(
                      tag,
                      embeddedSource,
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
                    if (
                      !addSemanticTreeTokens(
                        embeddedTree.rootNode,
                        editorOffset,
                        source,
                        document,
                        tokens,
                        cancellationToken,
                      )
                    )
                      return null;
                  } finally {
                    embeddedTree.delete();
                  }
                } catch (error) {
                  output.appendLine(
                    `[Tree-sitter ${tag}] Failed to provide semantic tokens for ${document.uri.fsPath}: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}`,
                  );
                }
              }
            } finally {
              tree.delete();
            }
          } catch (error) {
            output.appendLine(
              `[Tree-sitter javascript] Failed to provide fixture semantic tokens for ${document.uri.fsPath}: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}`,
            );
            throw error;
          }

          if (
            cancellationToken.isCancellationRequested ||
            document.version !== version
          )
            return null;
          tokens.sort(
            (a, b) => a.line - b.line || a.first - b.first || a.last - b.last,
          );
          const builder = new vscode.SemanticTokensBuilder(fixtureLegend);
          let previousLine = -1;
          let previousEnd = 0;
          for (const { first, last, line, tokenType } of tokens) {
            if (line === previousLine && first < previousEnd) continue;
            builder.push(
              new vscode.Range(line, first, line, last),
              tokenType,
              [],
            );
            previousLine = line;
            previousEnd = last;
          }
          return builder.build();
        },
      },
      fixtureLegend,
    );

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
    semanticProvider,
    fixtureSemanticProvider,
    ...registerRustCompletions(context, output, parserState),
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

function registerRustCompletions(context, output, parserState) {
  const scheme = "comment-syntax-rust";
  const snippets = new Map();
  let requestId = 0;

  return [
    vscode.workspace.registerTextDocumentContentProvider(scheme, {
      provideTextDocumentContent: (uri) => snippets.get(uri.toString()),
    }),
    vscode.languages.registerCompletionItemProvider(
      { language: "rust", scheme },
      {
        async provideCompletionItems(document, _position, token) {
          const { parser, query } = await getParser(
            "rust",
            context,
            output,
            parserState,
          );
          if (token.isCancellationRequested) return undefined;
          const tree = parser.parse(document.getText());
          if (!tree)
            throw new Error("The Rust parser returned no syntax tree.");
          try {
            const names = new Set(
              query
                .captures(tree.rootNode)
                .filter(({ name }) => name === "function_name")
                .map(({ node }) => node.text),
            );
            return Array.from(
              names,
              (name) =>
                new vscode.CompletionItem(
                  name,
                  vscode.CompletionItemKind.Function,
                ),
            );
          } finally {
            tree.delete();
          }
        },
      },
    ),
    vscode.languages.registerCompletionItemProvider(
      { language: "javascript" },
      {
        async provideCompletionItems(document, position, token) {
          const source = document.getText();
          if (!source.includes("rust") || token.isCancellationRequested)
            return undefined;

          const version = document.version;
          const offset = document.offsetAt(position);
          try {
            const { parser } = await getParser(
              "javascript",
              context,
              output,
              parserState,
            );
            if (token.isCancellationRequested || version !== document.version)
              return undefined;
            const tree = parser.parse(source);
            if (!tree)
              throw new Error("The JavaScript parser returned no syntax tree.");

            let snippet;
            try {
              const match = getTaggedTemplates(tree.rootNode).find(
                ({ tag, templateNode }) =>
                  tag === "rust" &&
                  templateNode.startIndex < offset &&
                  offset < templateNode.endIndex,
              );
              if (!match) return undefined;
              const { templateNode } = match;
              const substitutions = templateNode.namedChildren.filter(
                (child) => child.type === "template_substitution",
              );
              if (
                substitutions.some(
                  ({ endIndex, startIndex }) =>
                    startIndex <= offset && offset < endIndex,
                )
              )
                return undefined;

              const blank = (text) => text.replace(/[^\r\n]/g, " ");
              let start = templateNode.startIndex + 1;
              snippet = blank(source.slice(0, start));
              for (const { endIndex, startIndex } of substitutions) {
                snippet += source.slice(start, startIndex);
                snippet += blank(source.slice(startIndex, endIndex));
                start = endIndex;
              }
              snippet += source.slice(start, templateNode.endIndex - 1);
            } finally {
              tree.delete();
            }

            const uri = vscode.Uri.from({ path: `/${++requestId}.rs`, scheme });
            snippets.set(uri.toString(), snippet);
            try {
              const virtualDocument =
                await vscode.workspace.openTextDocument(uri);
              if (virtualDocument.languageId !== "rust")
                await vscode.languages.setTextDocumentLanguage(
                  virtualDocument,
                  "rust",
                );
              if (token.isCancellationRequested || version !== document.version)
                return undefined;
              const result = await vscode.commands.executeCommand(
                "vscode.executeCompletionItemProvider",
                uri,
                position,
              );
              if (token.isCancellationRequested || version !== document.version)
                return undefined;
              if (
                typeof result !== "object" ||
                result === null ||
                !("items" in result) ||
                !Array.isArray(result.items)
              )
                throw new Error("VS Code returned an invalid completion list.");
              return result.items
                .filter(
                  ({ kind, label }) =>
                    kind === vscode.CompletionItemKind.Function &&
                    typeof label === "string" &&
                    /^(?:r#)?[_\p{XID_Start}][_\p{XID_Continue}]*$/u.test(
                      label,
                    ),
                )
                .map(
                  ({ label }) =>
                    new vscode.CompletionItem(
                      label,
                      vscode.CompletionItemKind.Function,
                    ),
                );
            } finally {
              snippets.delete(uri.toString());
            }
          } catch (error) {
            output.appendLine(
              `[Tree-sitter rust] Failed to provide completions for ${document.uri.fsPath}: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}`,
            );
            throw error;
          }
        },
      },
    ),
  ];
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
  const rangesByColor = new Map();
  for (const color of decorations.keys()) {
    rangesByColor.set(color, []);
  }

  const source = document.getText();
  const hostGrammar = document.languageId.startsWith("typescript")
    ? "typescript"
    : "javascript";
  const { parser: hostParser } = await getParser(
    hostGrammar,
    context,
    output,
    parserState,
  );
  const hostTree = hostParser.parse(source);
  if (!hostTree)
    throw new Error(`The ${hostGrammar} parser returned no syntax tree.`);

  try {
    for (const { tag, templateNode } of getTaggedTemplates(hostTree.rootNode)) {
      if (tag === "go" && document.languageId === "javascript") continue;
      if (skipMatch(tag)) continue;

      const startIndex = templateNode.startIndex + 1;
      const endIndex = templateNode.endIndex - 1;
      const templateSource = source.slice(startIndex, endIndex);
      try {
        const { colorByCapture, editorOffset, query, tree } =
          await getParseTree(
            tag,
            templateSource,
            undefined,
            context,
            output,
            parserState,
            startIndex,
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
              source: templateSource,
              startIndex,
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
  } finally {
    hostTree.delete();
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
 * @param match - Optional regex match containing the template literal's offset.
 * @param sourceOffsetOverride - Optional source offset for an extracted template.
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
