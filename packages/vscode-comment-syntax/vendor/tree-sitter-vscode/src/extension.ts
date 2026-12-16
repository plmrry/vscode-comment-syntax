import * as fs from "node:fs";
import path from "node:path";
import * as vscode from "vscode";
import * as ts from "web-tree-sitter";
import { Parser } from "web-tree-sitter";

const OUTPUT_CHANNEL = vscode.window.createOutputChannel("tree-sitter-vscode");

// VSCode default token types and modifiers from:
// https://code.visualstudio.com/api/language-extensions/semantic-highlight-guide#standard-token-types-and-modifiers
const TOKEN_TYPES = [
  "namespace",
  "class",
  "enum",
  "interface",
  "struct",
  "typeParameter",
  "type",
  "parameter",
  "variable",
  "property",
  "enumMember",
  "decorator",
  "event",
  "function",
  "method",
  "macro",
  "label",
  "comment",
  "string",
  "keyword",
  "number",
  "regexp",
  "operator",
];
const TOKEN_MODIFIERS = [
  "declaration",
  "definition",
  "readonly",
  "static",
  "deprecated",
  "abstract",
  "async",
  "modification",
  "documentation",
  "defaultLibrary",
];
const LEGEND = new vscode.SemanticTokensLegend(TOKEN_TYPES, TOKEN_MODIFIERS);

type SemanticTokenTypeMapping = {
  targetTokenModifiers?: string[];
  targetTokenType: string;
};
type Config = {
  folds?: string;
  highlights: string;
  injectionOnly: boolean;
  injections?: string;
  lang: string;
  parser: string;
  semanticTokenTypeMappings?: Record<string, SemanticTokenTypeMapping>;
};
type Language = {
  foldQuery?: ts.Query;
  highlightQuery: ts.Query;
  injectionQuery?: ts.Query;
  parser: Parser;
  semanticTokenTypeMappings?: Record<string, SemanticTokenTypeMapping>;
};
type Token = {
  modifiers: string[];
  range: vscode.Range;
  type: string;
};
type Injection = {
  range: vscode.Range;
  tokens: Token[];
};

/**
 * Called once on extension initialization and again if the reload command is triggered.
 * It reads the configuration and registers the semantic tokens provider.
 */
export function activate(rawConfigs: any[], context: vscode.ExtensionContext) {
  console.log("Activate");

  const configs = parseConfigs(rawConfigs);

  console.log("Parsed");

  const cache = new LanguageCache(configs);

  console.log("Cached");

  const languageMap = configs
    .filter((config) => !config.injectionOnly)
    .map((config) => {
      return { language: config.lang };
    });

  console.log("lang map", languageMap);
  
  const provider = vscode.languages.registerDocumentSemanticTokensProvider(
    languageMap,
    new SemanticTokensProvider(cache),
    LEGEND,
  );
  context.subscriptions.push(provider);

  // setup the selection range provider
  const selectionProvider = vscode.languages.registerSelectionRangeProvider(
    languageMap,
    new SelectionRangeProvider(cache),
  );
  context.subscriptions.push(selectionProvider);

  // setup the folding range provider
  let foldProvider: undefined | vscode.Disposable;
  const foldConfigs = configs.filter(
    (config) => !config.injectionOnly && config.folds !== undefined,
  );
  if (foldConfigs.length > 0) {
    const foldLanguageMap = foldConfigs.map((config) => {
      return { language: config.lang };
    });
    foldProvider = vscode.languages.registerFoldingRangeProvider(
      foldLanguageMap,
      new FoldingRangeProvider(cache),
    );
    context.subscriptions.push(foldProvider);
  }

  // setup incremental parsing listeners
  const onDidChange = vscode.workspace.onDidChangeTextDocument((event) => {
    cache.applyEdits(event);
  });
  context.subscriptions.push(onDidChange);
  const onDidClose = vscode.workspace.onDidCloseTextDocument((document) => {
    cache.removeDocument(document.uri);
  });
  context.subscriptions.push(onDidClose);

  // setup the reload command
  const reload = vscode.commands.registerCommand(
    "tree-sitter-vscode.reload",
    () => {
      // dispose of the old providers and clear the list of subscriptions
      reload.dispose();
      provider.dispose();
      selectionProvider.dispose();
      foldProvider?.dispose();
      onDidChange.dispose();
      onDidClose.dispose();
      context.subscriptions.length = 0;
      // reinitialize the extension
      activate(rawConfigs, context);
    },
  );
  context.subscriptions.push(reload);
}

/**
 * Called when the extension is deactivated.
 */
export function deactivate() {
  /* empty */
}

function parseConfigs(configs: unknown): Config[] {
  if (!Array.isArray(configs)) {
    throw new TypeError("Expected a list.");
  }
  return configs
    .map((config) => {
      const lang = config["lang"];
      const parser = config["parser"];
      const highlights = config["highlights"];
      const injections = config["injections"];
      const folds = config["folds"];
      let injectionOnly = config["injectionOnly"];
      const semanticTokenTypeMappings = config["semanticTokenTypeMappings"];
      if (typeof lang !== "string") {
        throw new TypeError("Expected `lang` to be a string.");
      }
      if (typeof parser !== "string") {
        throw new TypeError("Expected `parser` to be a string.");
      }
      if (typeof highlights !== "string") {
        throw new TypeError("Expected `highlights` to be a string.");
      }
      if (injections !== undefined && typeof injections !== "string") {
        throw new TypeError("Expected `injections` to be a string.");
      }
      if (folds !== undefined && typeof folds !== "string") {
        throw new TypeError("Expected `folds` to be a string.");
      }
      if (injectionOnly !== undefined && typeof injectionOnly !== "boolean") {
        throw new TypeError("Expected `injectionOnly` to be a boolean.");
      }
      if (
        semanticTokenTypeMappings !== undefined &&
        (typeof semanticTokenTypeMappings !== "object" ||
          semanticTokenTypeMappings === null)
      ) {
        throw new TypeError(
          "Expected `semanticTokenTypeMappings` to be an object.",
        );
      }
      if (injectionOnly === undefined) {
        injectionOnly = false;
      }
      return {
        folds,
        highlights,
        injectionOnly,
        injections,
        lang,
        parser,
        semanticTokenTypeMappings,
      };
    })
    .map((config) => {
      const parser = toAbsolutePath(config.parser);
      const highlights = toAbsolutePath(config.highlights);
      const injections =
        config.injections !== undefined
          ? toAbsolutePath(config.injections)
          : undefined;
      const folds =
        config.folds !== undefined ? toAbsolutePath(config.folds) : undefined;
      return { ...config, folds, highlights, injections, parser };
    });
}

function toAbsolutePath(file: string): string {
  if (path.isAbsolute(file)) {
    return file;
  }

  const workspaceFolders = vscode.workspace.workspaceFolders;
  if (!workspaceFolders || workspaceFolders.length === 0) {
    throw new Error(
      "Trying to resolve a relative path, but no workspace folder is open.",
    );
  }

  const workspaceRoot = workspaceFolders[0].uri.fsPath;
  return path.resolve(workspaceRoot, file);
}

class LanguageCache {
  readonly configs: Config[];
  private trees = new Map<string, ts.Tree>();
  private tsLangs: Record<string, Language> = {};

  constructor(configs: Config[]) {
    this.configs = configs;
  }

  /**
   * Applies document edits to the cached tree and re-parses incrementally.
   * Changes are applied in reverse document order so positions remain valid.
   */
  applyEdits(event: vscode.TextDocumentChangeEvent): void {
    const uri = event.document.uri.toString();
    const tree = this.trees.get(uri);
    if (!tree) return;

    const lang = this.tsLangs[event.document.languageId];
    if (!lang) return;

    const changes = [...event.contentChanges].sort(
      (a, b) => b.rangeOffset - a.rangeOffset,
    );

    for (const change of changes) {
      const startPosition: ts.Point = {
        column: change.range.start.character,
        row: change.range.start.line,
      };
      const oldEndPosition: ts.Point = {
        column: change.range.end.character,
        row: change.range.end.line,
      };
      const newLines = change.text.split("\n");
      const newEndPosition: ts.Point = {
        column:
          newLines.length === 1
            ? startPosition.column + newLines[0].length
            : newLines[newLines.length - 1].length,
        row: startPosition.row + newLines.length - 1,
      };

      tree.edit(
        new ts.Edit({
          newEndIndex: change.rangeOffset + change.text.length,
          newEndPosition,
          oldEndIndex: change.rangeOffset + change.rangeLength,
          oldEndPosition,
          startIndex: change.rangeOffset,
          startPosition,
        }),
      );
    }

    const newTree = lang.parser.parse(event.document.getText(), tree);
    if (newTree) {
      this.trees.set(uri, newTree);
    }
  }

  async getLanguage(lang: string): Promise<Language | undefined> {
    if (!(lang in this.tsLangs)) {
      const config = this.configs.find((config) => config.lang === lang);
      if (config === undefined) {
        return undefined;
      }
      this.tsLangs[lang] = await initLanguage(config);
    }
    return this.tsLangs[lang];
  }

  /**
   * Returns a syntax tree for the document, using incremental parsing when possible.
   * The returned tree is a copy safe for the caller to use without interference
   * from subsequent edits.
   */
  getTree(document: vscode.TextDocument): null | ts.Tree {
    const lang = this.tsLangs[document.languageId];
    if (!lang) return null;

    const uri = document.uri.toString();
    const cached = this.trees.get(uri);
    if (cached) {
      return cached.copy();
    }

    const tree = lang.parser.parse(document.getText());
    if (tree) {
      this.trees.set(uri, tree);
    }
    return tree;
  }

  removeDocument(uri: vscode.Uri): void {
    this.trees.delete(uri.toString());
  }
}

async function initLanguage(config: Config): Promise<Language> {
  // log(() => {
  // return `Initializing language: ${config.lang}`;
  // });
  await Parser.init().catch();
  const parser = new Parser();
  const lang = await ts.Language.load(config.parser);
  // log(`Tree-Sitter ABI version for ${config.lang} is ${lang.abiVersion}.`);
  parser.setLanguage(lang);
  const queryText = fs.readFileSync(config.highlights, "utf-8");
  const highlightQuery = new ts.Query(lang, queryText);
  let injectionQuery = undefined;
  if (config.injections !== undefined) {
    const injectionText = fs.readFileSync(config.injections, "utf-8");
    injectionQuery = new ts.Query(lang, injectionText);
  }
  let foldQuery = undefined;
  if (config.folds !== undefined) {
    const foldText = fs.readFileSync(config.folds, "utf-8");
    foldQuery = new ts.Query(lang, foldText);
  }
  return {
    foldQuery,
    highlightQuery,
    injectionQuery,
    parser,
    semanticTokenTypeMappings: config.semanticTokenTypeMappings,
  };
}

function convertPosition(pos: ts.Point): vscode.Position {
  return new vscode.Position(pos.row, pos.column);
}

function addPosition(range: vscode.Range, pos: vscode.Position): vscode.Range {
  const start =
    range.start.line == 0
      ? new vscode.Position(
          range.start.line + pos.line,
          range.start.character + pos.character,
        )
      : new vscode.Position(range.start.line + pos.line, range.start.character);
  const end =
    range.end.line == 0
      ? new vscode.Position(
          range.end.line + pos.line,
          range.end.character + pos.character,
        )
      : new vscode.Position(range.end.line + pos.line, range.end.character);
  return new vscode.Range(start, end);
}

function parseCaptureName(name: string): { modifiers: string[]; type: string } {
  const parts = name.split(".");
  if (parts.length === 0) {
    throw new Error("Capture name is empty.");
  } else if (parts.length === 1) {
    return { modifiers: [], type: parts[0] };
  } else {
    return { modifiers: parts.slice(1), type: parts[0] };
  }
}

/**
 * Semantic tokens cannot span multiple lines,
 * so if the range doesn't end in the same line,
 * one token for each line is created.
 */
function splitToken(token: Token): Token[] {
  const start = token.range.start;
  const end = token.range.end;
  if (start.line != end.line) {
    // 100_0000 is chosen as the arbitrary length, since the actual line length is unknown.
    // Choosing a big number works, while `Number.MAX_VALUE` seems to confuse VSCode.
    const maxLineLength = 100_000;
    const lineDiff = end.line - start.line;
    if (lineDiff < 0) {
      throw new RangeError("Invalid token range");
    }
    const tokens: Token[] = [];
    // token for the first line, beginning at the start char
    tokens.push({
      modifiers: token.modifiers,
      range: new vscode.Range(
        start,
        new vscode.Position(start.line, maxLineLength),
      ),
      type: token.type,
    });
    // tokens for intermediate lines, spanning from 0 to maxLineLength
    for (let i = 1; i < lineDiff; i++) {
      const middleToken: Token = {
        modifiers: token.modifiers,
        range: new vscode.Range(
          new vscode.Position(start.line + i, 0),
          new vscode.Position(start.line + i, maxLineLength),
        ),
        type: token.type,
      };
      tokens.push(middleToken);
    }
    // token for the last line, ending at the end char
    tokens.push({
      modifiers: token.modifiers,
      range: new vscode.Range(new vscode.Position(end.line, 0), end),
      type: token.type,
    });
    return tokens;
  } else {
    return [token];
  }
}

class SemanticTokensProvider implements vscode.DocumentSemanticTokensProvider {
  private readonly cache: LanguageCache;

  constructor(cache: LanguageCache) {
    this.cache = cache;
  }

  /**
   * Get the injection range and tokens for a specific match.
   */
  async getInjection(match: ts.QueryMatch): Promise<Injection | null> {
    // determine language
    const {
      "injection.language": injectionLanguage,
      // TODO: add support for self and parent injections
      // "injection.self": injectionSelf,
      // "injection.parent": injectionParent
    } = match.setProperties || {};
    // the language is hard coded by "set!"
    const hardCoded =
      typeof injectionLanguage == "string" ? injectionLanguage : undefined;
    // dynamically determined language
    const dynamic = match.captures.find(
      (capture) => capture.name === "injection.language",
    )?.node.text;
    // custom language determination by capture name
    const name = match.captures.find((capture) =>
      this.cache.configs.map((config) => config.lang).includes(capture.name),
    )?.name;

    const lang = hardCoded || dynamic || name;
    if (lang === undefined) return null;

    // determine capture
    let capture = undefined;
    if (hardCoded !== undefined) {
      if (match.captures.length === 0) return null;
      // use first capture (there should only be one)
      capture = match.captures[0];
    } else if (dynamic !== undefined) {
      capture = match.captures.find(
        (capture) => capture.name === "injection.content",
      );
    } else if (name !== undefined) {
      capture = match.captures.find((capture) => capture.name === name);
    }
    if (capture === undefined) return null;

    // get language config
    const langConfig = await this.cache.getLanguage(lang);
    if (langConfig === undefined) return null;

    const injectionTree = langConfig.parser.parse(capture.node.text);
    if (injectionTree === null) return null;
    const tokens = await this.parseToTokens(
      langConfig,
      injectionTree,
      capture.node.startPosition,
    );
    const range = new vscode.Range(
      convertPosition(capture.node.startPosition),
      convertPosition(capture.node.endPosition),
    );
    return { range, tokens };
  }

  /**
   * Matches the given injection query against the given node and returns the highlighting tokens.
   * This also works for nested injections.
   */
  async getInjections(
    injectionQuery: ts.Query,
    node: ts.Node,
  ): Promise<Injection[]> {
    const matches = injectionQuery.matches(node);
    const injections = matches.map(
      async (match) => await this.getInjection(match),
    );
    return (await Promise.all(injections)).filter(
      (injection): injection is Injection => injection !== null,
    );
  }

  matchesToTokens(lang: Language, matches: ts.QueryMatch[]): Token[] {
    const unsplitTokens: Token[] = matches
      .flatMap((match) => match.captures)
      .flatMap((capture) => {
        // Store the original capture name before splitting
        const originalCaptureName = capture.name;
        let { modifiers, type } = parseCaptureName(capture.name);
        const start = convertPosition(capture.node.startPosition);
        const end = convertPosition(capture.node.endPosition);

        // First check if we have a mapping for the original unsplit name
        if (
          lang.semanticTokenTypeMappings &&
          Object.prototype.hasOwnProperty.call(
            lang.semanticTokenTypeMappings,
            originalCaptureName,
          )
        ) {
          const mapping = lang.semanticTokenTypeMappings[originalCaptureName];

          type = mapping.targetTokenType;
          modifiers = mapping.targetTokenModifiers ?? [];

          // log(() => {
          //   return `Applied type mapping for original name: ${originalCaptureName} → ${mapping.targetTokenType}${
          //     mapping.targetTokenModifiers &&
          //     mapping.targetTokenModifiers.length > 0
          //       ? ` with modifiers: ${mapping.targetTokenModifiers.join(", ")}`
          //       : ""
          //   }`;
          // });
        }
        // If no mapping for the full name, check for just the type
        else if (
          lang.semanticTokenTypeMappings &&
          Object.prototype.hasOwnProperty.call(
            lang.semanticTokenTypeMappings,
            type,
          )
        ) {
          const mapping = lang.semanticTokenTypeMappings[type];

          type = mapping.targetTokenType;
          modifiers = mapping.targetTokenModifiers ?? [];

          // log(() => {
          //   return `Applied type mapping for base type: ${type} → ${mapping.targetTokenType}${
          //     mapping.targetTokenModifiers &&
          //     mapping.targetTokenModifiers.length > 0
          //       ? ` with modifiers: ${mapping.targetTokenModifiers.join(", ")}`
          //       : ""
          //   }`;
          // });
        }

        if (TOKEN_TYPES.includes(type)) {
          const validModifiers = modifiers.filter((modifier) =>
            TOKEN_MODIFIERS.includes(modifier),
          );
          const token: Token = {
            modifiers: validModifiers,
            range: new vscode.Range(start, end),
            type: type,
          };
          return token;
        } else {
          return [];
        }
      });

    return unsplitTokens
      .flatMap((token) => {
        // Get all tokens contained within this token
        const contained = unsplitTokens.filter(
          (t) => !token.range.isEqual(t.range) && token.range.contains(t.range),
        );

        if (contained.length > 0) {
          // Sort contained tokens by their start position
          const sortedContained = contained.sort((a, b) =>
            a.range.start.compareTo(b.range.start),
          );

          const resultTokens = [];
          let currentPos = token.range.start;

          // Create tokens for the gaps between contained tokens
          for (const containedToken of sortedContained) {
            // If there's a gap before this contained token, create a token for it
            if (currentPos.compareTo(containedToken.range.start) < 0) {
              resultTokens.push({
                ...token,
                range: new vscode.Range(currentPos, containedToken.range.start),
              });
            }
            currentPos = containedToken.range.end;
          }

          // Add token for the gap after the last contained token if needed
          if (currentPos.compareTo(token.range.end) < 0) {
            resultTokens.push({
              ...token,
              range: new vscode.Range(currentPos, token.range.end),
            });
          }

          return resultTokens;
        } else {
          return token;
        }
      })
      .flatMap(splitToken);
  }

  /**
   * Returns the highlighting tokens for the given syntax tree.
   * Calls `getInjections` for nested injections.
   */
  async parseToTokens(
    lang: Language,
    tree: ts.Tree,
    startPosition: ts.Point,
  ): Promise<Token[]> {
    const { highlightQuery, injectionQuery } = lang;
    const matches = highlightQuery.matches(tree.rootNode);
    let tokens = this.matchesToTokens(lang, matches);
    if (injectionQuery !== undefined) {
      const injections = await this.getInjections(
        injectionQuery,
        tree.rootNode,
      );
      // merge the injection tokens with the main tokens
      for (const injection of injections) {
        if (injection.tokens.length > 0) {
          const range = injection.range;
          tokens = tokens
            // remove all tokens that are contained in an injection
            .filter((token) => !range.contains(token.range))
            // split tokens that are partially contained in an injection
            .flatMap((token) => {
              if (token.range.intersection(range) !== undefined) {
                const newTokens: Token[] = [];
                if (token.range.start.isBefore(range.start)) {
                  const before = new vscode.Range(
                    token.range.start,
                    range.start,
                  );
                  newTokens.push({ ...token, range: before });
                }
                if (token.range.end.isAfter(range.end)) {
                  const after = new vscode.Range(range.end, token.range.end);
                  newTokens.push({ ...token, range: after });
                }
                return newTokens;
              } else {
                return [token];
              }
            });
        }
      }
      tokens = tokens.concat(
        injections.map((injection) => injection.tokens).flat(),
      );
    }
    tokens = tokens.map((token) => {
      return {
        ...token,
        range: addPosition(token.range, convertPosition(startPosition)),
      };
    });
    return tokens;
  }

  /**
   * Called regularly by VSCode to provide semantic tokens for the given document.
   * It parses the document with the corresponding language parser and returns the tokens.
   */
  async provideDocumentSemanticTokens(
    document: vscode.TextDocument,
    token: vscode.CancellationToken,
  ) {
    const tsLang = await this.cache.getLanguage(document.languageId);
    if (tsLang === undefined) {
      throw new Error("No config for lang provided.");
    }
    const tree = this.cache.getTree(document);
    if (tree === null) {
      throw new Error("Failed to parse document.");
    }
    const tokens = await this.parseToTokens(tsLang, tree, {
      column: 0,
      row: 0,
    });
    const builder = new vscode.SemanticTokensBuilder(LEGEND);
    tokens.forEach((token) =>
      builder.push(token.range, token.type, token.modifiers),
    );
    return builder.build();
  }
}

class SelectionRangeProvider implements vscode.SelectionRangeProvider {
  private readonly cache: LanguageCache;

  constructor(cache: LanguageCache) {
    this.cache = cache;
  }

  async provideSelectionRanges(
    document: vscode.TextDocument,
    positions: vscode.Position[],
    token: vscode.CancellationToken,
  ): Promise<vscode.SelectionRange[]> {
    await this.cache.getLanguage(document.languageId);
    const tree = this.cache.getTree(document);
    if (tree === null) {
      return [];
    }

    return positions
      .map((position) => {
        const tsPoint: ts.Point = {
          column: position.character,
          row: position.line,
        };
        let node: null | ts.Node = tree.rootNode.descendantForPosition(tsPoint);

        // Collect ranges from innermost to outermost, skipping duplicates
        const ranges: vscode.Range[] = [];
        while (node !== null) {
          const range = new vscode.Range(
            convertPosition(node.startPosition),
            convertPosition(node.endPosition),
          );
          if (
            ranges.length === 0 ||
            !range.isEqual(ranges[ranges.length - 1])
          ) {
            ranges.push(range);
          }
          node = node.parent;
        }

        // Build the chain from outermost to innermost so that
        // each SelectionRange's parent is the next larger range
        let selectionRange: undefined | vscode.SelectionRange;
        for (let i = ranges.length - 1; i >= 0; i--) {
          selectionRange = new vscode.SelectionRange(ranges[i], selectionRange);
        }

        return selectionRange;
      })
      .filter((selectionRange) => selectionRange !== undefined);
  }
}

class FoldingRangeProvider implements vscode.FoldingRangeProvider {
  private readonly cache: LanguageCache;

  constructor(cache: LanguageCache) {
    this.cache = cache;
  }

  async provideFoldingRanges(
    document: vscode.TextDocument,
    context: vscode.FoldingContext,
    token: vscode.CancellationToken,
  ): Promise<vscode.FoldingRange[]> {
    const tsLang = await this.cache.getLanguage(document.languageId);
    if (tsLang === undefined) {
      return [];
    }
    if (tsLang.foldQuery === undefined) {
      return [];
    }

    const tree = this.cache.getTree(document);
    if (tree === null) {
      return [];
    }

    const matches = tsLang.foldQuery.matches(tree.rootNode);
    const foldingRanges: vscode.FoldingRange[] = [];

    for (const match of matches) {
      if (match.captures.length <= 0) continue;
      const firstCapture = match.captures[0];
      const lastCapture = match.captures[match.captures.length - 1];
      const startLine = firstCapture.node.startPosition.row;
      const endLine = lastCapture.node.endPosition.row;

      // Only create a fold if it spans at least 2 lines
      if (endLine > startLine) {
        const kind = this.captureNameToFoldKind(firstCapture.name);
        foldingRanges.push(new vscode.FoldingRange(startLine, endLine, kind));
      }
    }

    // log(
    //   () =>
    //     `Provided ${foldingRanges.length} folding ranges for ${document.languageId}`,
    // );
    return foldingRanges;
  }

  private captureNameToFoldKind(
    name: string,
  ): undefined | vscode.FoldingRangeKind {
    switch (name) {
      case "fold":
        return vscode.FoldingRangeKind.Region;
      case "fold.comment":
        return vscode.FoldingRangeKind.Comment;
      case "fold.imports":
        return vscode.FoldingRangeKind.Imports;
      default:
        if (name.startsWith("fold")) {
          return vscode.FoldingRangeKind.Region;
        }
        return undefined;
    }
  }
}
