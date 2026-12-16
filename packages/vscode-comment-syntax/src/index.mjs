import url from "node:url";
import * as vscode from "vscode";
import { Language, Parser, Query } from "web-tree-sitter";

const hosts = new Map([
  ["javascript", "javascript"],
  ["javascriptreact", "javascript"],
  ["typescript", "typescript"],
  ["typescriptreact", "tsx"],
]);

const languages = new Set([
  "bash",
  "c",
  "cpp",
  "css",
  "go",
  "javascript",
  "markdown",
  "markdown_inline",
  "python",
  "ruby",
  "rust",
  "sql",
  "svelte",
  "tsx",
  "typescript",
  "yaml",
]);

const aliases = new Map([
  ["c++", "cpp"],
  ["js", "javascript"],
  ["jsx", "javascript"],
  ["md", "markdown"],
  ["py", "python"],
  ["rb", "ruby"],
  ["rs", "rust"],
  ["sh", "bash"],
  ["ts", "typescript"],
  ["yml", "yaml"],
]);

const injectionQuery = `
((comment) @injection.language
  .
  [
    (template_string) @injection.content
    (expression_statement (template_string) @injection.content)
  ])
`;

const tokenTypes = new Map([
  ["attribute", "decorator"],
  ["boolean", "keyword"],
  ["character", "string"],
  ["comment", "comment"],
  ["constant.builtin", "keyword"],
  ["constant", "enumMember"],
  ["constructor", "class"],
  ["function.macro", "macro"],
  ["function.method", "method"],
  ["function", "function"],
  ["keyword", "keyword"],
  ["label", "label"],
  ["markup.heading", "type"],
  ["markup", "string"],
  ["module", "namespace"],
  ["number", "number"],
  ["operator", "operator"],
  ["property", "property"],
  ["string.regexp", "regexp"],
  ["string", "string"],
  ["tag.attribute", "property"],
  ["tag", "type"],
  ["type", "type"],
  ["variable.member", "property"],
  ["variable.parameter", "parameter"],
  ["variable", "variable"],
]);

const legend = new vscode.SemanticTokensLegend([
  ...new Set(tokenTypes.values()),
]);

function tokenIndex(name) {
  const [group, detail] = name.split(".");
  const type = tokenTypes.get(`${group}.${detail}`) ?? tokenTypes.get(group);
  return type ? legend.tokenTypes.indexOf(type) + 1 : 0;
}

async function loadLanguage(id) {
  const { default: grammar } = await import(`@lumis-sh/wasm-${id}`);
  const language = await Language.load(url.fileURLToPath(grammar.wasm));
  const queries = grammar.languagePackage.languages[id];
  const injections = [...hosts.values()].includes(id)
    ? injectionQuery
    : ["markdown", "svelte"].includes(id)
      ? queries.injections
      : null;
  const highlights = new Query(
    language,
    id === "css"
      ? "(plain_value) @constant\n" + queries.highlights
      : queries.highlights,
  );
  const injection = injections ? new Query(language, injections) : null;
  const parser = new Parser().setLanguage(language);
  return {
    dispose() {
      parser.delete();
      highlights.delete();
      injection?.delete();
    },
    highlights,
    injection,
    parser,
  };
}

function getBlocks(query, root) {
  const blocks = [];
  for (const match of query.matches(root)) {
    const marker = match.captures.find(
      (c) => c.name === "injection.language",
    )?.node;
    const node = match.captures.find(
      (c) => c.name === "injection.content",
    )?.node;
    if (!node) continue;
    const template = node.type === "template_string";
    const name = template
      ? marker?.text.match(/^\/\*\s*([\w+]+)\s*\*\/$/)?.[1]
      : (marker?.text ?? match.setProperties?.["injection.language"]);
    if (!name) continue;
    const key = name.toLowerCase();
    const id = aliases.get(key) ?? key;
    if (!languages.has(id)) continue;
    const start = node.startIndex + Number(template);
    const end =
      node.endIndex - Number(template && node.lastChild?.type === "`");
    const holes = template
      ? node.namedChildren
          .filter((child) => child.type === "template_substitution")
          .map((child) => [child.startIndex, child.endIndex])
      : [];
    if (start < end) blocks.push({ end, holes, id, start, template });
  }
  return blocks;
}

function matchesPredicate(captures, { operands, operator }) {
  if (!operator.endsWith("?")) return true;
  const target = operands.find((operand) => operand.type === "capture");
  const values = operands
    .filter((operand) => operand.type === "string")
    .map((operand) => operand.value);
  const node = target
    ? captures.find((capture) => capture.name === target.name)?.node
    : captures[0]?.node;
  if (!node) return false;
  if (operator === "contains?")
    return values.some((value) => node.text.includes(value));
  if (!operator.endsWith("has-parent?") && !operator.endsWith("has-ancestor?"))
    return true;
  let parent = node.parent;
  const negative = operator.startsWith("not-");
  while (parent) {
    if (values.includes(parent.type)) return !negative;
    if (operator.endsWith("parent?")) break;
    parent = parent.parent;
  }
  return negative;
}

function parse(language, source, embedded) {
  const tokens = new Uint8Array(source.length);
  const tree = language.parser.parse(source);
  if (!tree) return { blocks: [], tokens };
  try {
    const root = tree.rootNode;
    const blocks = language.injection
      ? getBlocks(language.injection, root)
      : [];
    if (!embedded) return { blocks, tokens };
    const captures = language.highlights
      .matches(root)
      .filter((match) =>
        language.highlights
          .predicatesForPattern(match.patternIndex)
          .every((predicate) => matchesPredicate(match.captures, predicate)),
      )
      .flatMap((match) => match.captures)
      .sort(
        (a, b) =>
          a.node.startIndex - b.node.startIndex ||
          b.node.endIndex - a.node.endIndex ||
          a.patternIndex - b.patternIndex,
      );
    for (const { name, node } of captures) {
      const type = tokenIndex(name);
      if (type || name === "none")
        tokens.fill(type, node.startIndex, node.endIndex);
    }
    return { blocks, tokens };
  } finally {
    tree.delete();
  }
}

function buildTokens(source, tokens) {
  const builder = new vscode.SemanticTokensBuilder(legend);
  let line = 0;
  let lineStart = 0;
  let start = 0;
  while (start < source.length) {
    if (source[start] === "\n" || source[start] === "\r") {
      if (source[start] === "\r" && source[start + 1] === "\n") start++;
      line++;
      lineStart = ++start;
      continue;
    }
    const type = tokens[start];
    let end = start + 1;
    while (tokens[end] === type && source[end] !== "\n" && source[end] !== "\r")
      end++;
    if (type) builder.push(line, start - lineStart, end - start, type - 1, 0);
    start = end;
  }
  return builder.build();
}

export function activate(context) {
  const cache = new Map();
  let ready;
  function getLanguage(id) {
    ready ??= Parser.init();
    if (!cache.has(id))
      cache.set(
        id,
        ready.then(() => loadLanguage(id)),
      );
    return cache.get(id);
  }

  async function highlight(id, source, cancellation, depth = 0) {
    const language = await getLanguage(id);
    if (cancellation.isCancellationRequested) return;
    const { blocks, tokens } = parse(language, source, depth > 0);
    if (depth >= 8) return tokens;
    for (const { end, holes, id: embedded, start, template } of blocks) {
      let body = source.slice(start, end);
      if (template) body = body.replace(/\\(?=`|\$\{)/g, " ");
      for (const [from, to] of holes) {
        body =
          body.slice(0, from - start) +
          source.slice(from, to).replace(/[^\r\n]/g, " ") +
          body.slice(to - start);
      }
      const inner = await highlight(embedded, body, cancellation, depth + 1);
      if (!inner) return;
      for (const [from, to] of holes)
        inner.set(tokens.subarray(from, to), from - start);
      tokens.set(inner, start);
    }
    return tokens;
  }

  const provider = {
    async provideDocumentSemanticTokens(document, cancellation) {
      const version = document.version;
      const source = document.getText();
      const tokens = await highlight(
        hosts.get(document.languageId),
        source,
        cancellation,
      );
      if (
        tokens &&
        !cancellation.isCancellationRequested &&
        document.version === version
      )
        return buildTokens(source, tokens);
    },
  };

  const overrides = new Map();
  async function checkProvider(document, edited = false) {
    if (!hosts.has(document.languageId) || document.uri.scheme !== "file")
      return;
    const marked = document.getText().matchAll(/\/\*\s*([\w+]+)\s*\*\/\s*`/g);
    if (
      !marked.some(
        ([, name]) =>
          languages.has(name.toLowerCase()) || aliases.has(name.toLowerCase()),
      )
    ) {
      overrides.get(document)?.dispose();
      overrides.delete(document);
      return;
    }
    if (edited && overrides.has(document)) return;
    const version = document.version;
    const selected = await vscode.commands.executeCommand(
      "vscode.provideDocumentSemanticTokensLegend",
      document.uri,
    );
    if (
      document.isClosed ||
      document.version !== version ||
      !selected ||
      typeof selected !== "object" ||
      !("tokenTypes" in selected) ||
      !Array.isArray(selected.tokenTypes) ||
      selected.tokenTypes.join() === legend.tokenTypes.join()
    )
      return;
    overrides.get(document)?.dispose();
    overrides.set(
      document,
      vscode.languages.registerDocumentSemanticTokensProvider(
        {
          language: document.languageId,
          pattern: document.uri.fsPath,
          scheme: "file",
        },
        provider,
        legend,
      ),
    );
  }

  context.subscriptions.push(
    vscode.languages.registerDocumentSemanticTokensProvider(
      [...hosts.keys()].map((language) => ({ language })),
      provider,
      legend,
    ),
    vscode.languages.onDidChangeDiagnostics((event) => {
      for (const { document } of vscode.window.visibleTextEditors) {
        if (
          event.uris.some((uri) => uri.toString() === document.uri.toString())
        )
          void checkProvider(document);
      }
    }),
    vscode.window.onDidChangeVisibleTextEditors((editors) => {
      for (const { document } of editors) void checkProvider(document);
    }),
    vscode.workspace.onDidChangeTextDocument(({ contentChanges, document }) => {
      if (
        contentChanges.length &&
        vscode.window.activeTextEditor?.document === document
      )
        void checkProvider(document, true);
    }),
    vscode.workspace.onDidCloseTextDocument((document) => {
      overrides.get(document)?.dispose();
      overrides.delete(document);
    }),
    {
      dispose() {
        for (const registration of overrides.values()) registration.dispose();
        overrides.clear();
        for (const entry of cache.values())
          void entry.then(
            (language) => language.dispose(),
            () => {},
          );
        cache.clear();
      },
    },
  );
  for (const { document } of vscode.window.visibleTextEditors)
    void checkProvider(document);
}
