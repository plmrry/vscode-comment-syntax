import url from "node:url";
import {
  createMessageConnection,
  StreamMessageReader,
  StreamMessageWriter,
} from "vscode-jsonrpc/node";
import { grammarPathsMap, hostGrammarMap } from "./maps.mjs";

const embeddedTag = /^\/\*\s*([a-z]+)\s*\*\/$/;
const documents = new Map();
let runtime;
let javascriptParser;
const embeddedParsers = new Map();

function getEmbeddedBlocks(tree, source) {
  const blocks = [];
  let previousComment;

  for (const node of tree.rootNode.descendantsOfType([
    "comment",
    "template_string",
  ])) {
    if (node.type === "comment") {
      previousComment = node;
      continue;
    }

    const tag = previousComment && embeddedTag.exec(previousComment.text);
    if (
      !tag ||
      tag[1] === "tsx" ||
      !Object.hasOwn(grammarPathsMap, tag[1]) ||
      source.slice(previousComment.endIndex, node.startIndex).trim() ||
      node.lastChild?.type !== "`" ||
      node.lastChild.isMissing
    )
      continue;

    const start = node.startIndex + 1;
    const end = node.endIndex - 1;
    const substitutions = node.namedChildren
      .filter((child) => child.type === "template_substitution")
      .map((child) => ({ end: child.endIndex, start: child.startIndex }));
    let body = "";
    let cursor = start;
    for (const substitution of substitutions) {
      body += source.slice(cursor, substitution.start);
      body += source
        .slice(substitution.start, substitution.end)
        .replace(/[^\r\n]/g, " ");
      cursor = substitution.end;
    }
    blocks.push({
      body: body + source.slice(cursor, end),
      end,
      language: tag[1],
      start,
      substitutions,
    });
  }

  return blocks;
}

async function loadParser(grammar) {
  runtime ??= import("../assets/web-tree-sitter/web-tree-sitter.js").then(
    async (module) => {
      await module.Parser.init();
      return module;
    },
  );
  const { Language, Parser } = await runtime;
  const language = await Language.load(
    url.fileURLToPath(
      new URL(`../${grammarPathsMap[grammar]}`, import.meta.url),
    ),
  );
  const parser = new Parser();
  parser.setLanguage(language);
  return parser;
}

function getParser(grammar) {
  if (!embeddedParsers.has(grammar)) {
    embeddedParsers.set(
      grammar,
      grammar === "javascript"
        ? (javascriptParser ??= loadParser(grammar))
        : loadParser(grammar),
    );
  }
  return embeddedParsers.get(grammar);
}

async function parseEmbeddedBlocks(document) {
  const parser = await getParser(hostGrammarMap[document.languageId]);
  const tree = parser.parse(document.text);
  if (!tree)
    throw new Error(`${document.languageId} parser returned no syntax tree.`);
  try {
    return getEmbeddedBlocks(tree, document.text);
  } finally {
    tree.delete();
  }
}

function offsetAt(text, position) {
  let offset = 0;
  let line = 0;
  while (line < position.line) {
    const nextLine = text.indexOf("\n", offset);
    if (nextLine === -1) return text.length;
    offset = nextLine + 1;
    line++;
  }
  return Math.min(offset + position.character, text.length);
}

function positionAt(text, offset) {
  const prefix = text.slice(0, offset);
  const lineStart = prefix.lastIndexOf("\n") + 1;
  return {
    character: offset - lineStart,
    line: (prefix.match(/\n/g) ?? []).length,
  };
}

function findSmallestNode(node, index) {
  for (const child of node.namedChildren) {
    if (child.startIndex <= index && index < child.endIndex) {
      return findSmallestNode(child, index) ?? child;
    }
  }
  return node.startIndex <= index && index <= node.endIndex ? node : undefined;
}

async function getHoverText(parser, block, offset, source) {
  const tree = parser.parse(block.body);
  if (!tree)
    throw new Error(`${block.language} parser returned no syntax tree.`);
  try {
    const index = offset - block.start;
    const node = findSmallestNode(tree.rootNode, index);
    if (!node || node === tree.rootNode) return null;
    let selected = node;
    let nodeType = node.type;
    if (block.language === "markdown" && node.type === "inline") {
      const inlineParser = await getParser("markdownInline");
      const inlineTree = inlineParser.parse(node.text);
      if (!inlineTree)
        throw new Error("Markdown inline parser returned no syntax tree.");
      try {
        const inlineNode = findSmallestNode(
          inlineTree.rootNode,
          index - node.startIndex,
        );
        if (inlineNode && inlineNode !== inlineTree.rootNode)
          nodeType = inlineNode.type;
      } finally {
        inlineTree.delete();
      }
    }
    while (
      selected.parent &&
      selected.text.length < 500 &&
      ![
        "enum_item",
        "function_definition",
        "function_item",
        "struct_item",
        "type_item",
      ].includes(selected.type)
    ) {
      selected = selected.parent;
    }
    const code = selected.text.slice(0, 500);
    const fence = "`".repeat(
      Math.max(2, ...(code.match(/`+/g) ?? []).map((run) => run.length)) + 1,
    );
    return {
      contents: {
        kind: "markdown",
        value: `**${block.language} syntax** · \`${nodeType}\`\n\n${fence}${block.language}\n${code}\n${fence}`,
      },
      range: {
        end: positionAt(source, block.start + selected.endIndex),
        start: positionAt(source, block.start + selected.startIndex),
      },
    };
  } finally {
    tree.delete();
  }
}

const connection = createMessageConnection(
  new StreamMessageReader(process.stdin),
  new StreamMessageWriter(process.stdout),
);

connection.onRequest("initialize", () => ({
  capabilities: {
    hoverProvider: true,
    textDocumentSync: 1,
  },
  serverInfo: { name: "comment-syntax-embedded-languages", version: "1.0.0" },
}));
connection.onNotification("textDocument/didOpen", ({ textDocument }) => {
  documents.set(textDocument.uri, {
    languageId: textDocument.languageId,
    text: textDocument.text,
    version: textDocument.version,
  });
});
connection.onNotification(
  "textDocument/didChange",
  ({ contentChanges, textDocument }) => {
    const document = documents.get(textDocument.uri);
    if (!document) return;
    document.text = contentChanges.at(-1)?.text ?? document.text;
    document.version = textDocument.version;
  },
);
connection.onNotification("textDocument/didClose", ({ textDocument }) => {
  documents.delete(textDocument.uri);
});
connection.onRequest("commentSyntax/embeddedBlocks", ({ uri, version }) => {
  const document = documents.get(uri);
  if (document?.version !== version) return null;
  return parseEmbeddedBlocks({ ...document });
});
connection.onRequest(
  "textDocument/hover",
  async ({ position, textDocument }) => {
    const document = documents.get(textDocument.uri);
    if (!document || !Object.hasOwn(hostGrammarMap, document.languageId))
      return null;

    const snapshot = { ...document };
    const offset = offsetAt(snapshot.text, position);
    const block = (await parseEmbeddedBlocks(snapshot)).find(
      ({ end, start, substitutions }) =>
        start <= offset &&
        offset < end &&
        !substitutions.some(
          (hole) => hole.start <= offset && offset < hole.end,
        ),
    );
    if (!block) return null;
    return await getHoverText(
      await getParser(block.language),
      block,
      offset,
      snapshot.text,
    );
  },
);
connection.onRequest("shutdown", () => null);
connection.onNotification("exit", () => {
  connection.dispose();
  process.exit(0);
});
connection.listen();
