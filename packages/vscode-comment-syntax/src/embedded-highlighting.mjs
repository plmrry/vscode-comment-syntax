import fs from "node:fs/promises";
import path from "node:path";
import url from "node:url";
import { parse, printParseErrorCode } from "jsonc-parser";
import * as vscode from "vscode";
import oniguruma from "vscode-oniguruma";
import textmate from "vscode-textmate";
import { usesInlineSemanticTokens } from "./embedded-semantic-tokens.mjs";

const foregroundMask = 0x1ff;
const foregroundOffset = 15;
const fontStyleMask = 0xf;
const fontStyleOffset = 11;

function getGrammarPaths(extensions) {
  const paths = new Map();
  for (const extension of extensions) {
    for (const grammar of extension.packageJSON.contributes?.grammars ?? []) {
      paths.set(
        grammar.scopeName,
        path.resolve(extension.extensionPath, grammar.path),
      );
    }
  }
  return paths;
}

async function readTheme(themePath, visited = new Set()) {
  if (visited.has(themePath))
    throw new Error(`Circular color theme include: ${themePath}`);
  visited.add(themePath);
  const errors = [];
  const theme = parse(await fs.readFile(themePath, "utf8"), errors);
  if (errors.length)
    throw new Error(`${themePath}: ${printParseErrorCode(errors[0].error)}`);
  const inherited = theme.include
    ? await readTheme(
        path.resolve(path.dirname(themePath), theme.include),
        visited,
      )
    : { foreground: undefined, settings: [] };
  if (typeof theme.tokenColors === "string")
    throw new Error(`Unsupported token color file in ${themePath}.`);
  return {
    foreground: theme.colors?.["editor.foreground"] ?? inherited.foreground,
    settings: [...inherited.settings, ...(theme.tokenColors ?? [])],
  };
}

async function getTheme(extensions) {
  const configuration = vscode.workspace.getConfiguration("workbench");
  const kind = vscode.window.activeColorTheme.kind;
  const preference =
    kind === vscode.ColorThemeKind.Light
      ? "preferredLightColorTheme"
      : kind === vscode.ColorThemeKind.HighContrastLight
        ? "preferredHighContrastLightColorTheme"
        : kind === vscode.ColorThemeKind.HighContrast
          ? "preferredHighContrastColorTheme"
          : "preferredDarkColorTheme";
  const automatic =
    kind === vscode.ColorThemeKind.HighContrast ||
    kind === vscode.ColorThemeKind.HighContrastLight
      ? vscode.workspace
          .getConfiguration("window")
          .get("autoDetectHighContrast")
      : vscode.workspace
          .getConfiguration("window")
          .get("autoDetectColorScheme");
  const name = configuration.get(automatic ? preference : "colorTheme");
  for (const extension of extensions) {
    for (const theme of extension.packageJSON.contributes?.themes ?? []) {
      if ((theme.id ?? theme.label) === name) {
        const { foreground, settings } = await readTheme(
          path.resolve(extension.extensionPath, theme.path),
        );
        return {
          settings: [
            ...(foreground ? [{ settings: { foreground } }] : []),
            ...settings,
            ...(vscode.workspace
              .getConfiguration("editor")
              .get("tokenColorCustomizations", { textMateRules: [] })
              .textMateRules ?? []),
          ],
        };
      }
    }
  }
  throw new Error(`Could not find the active color theme: ${name}`);
}

function resolveStyles(registry, grammar, block) {
  const ranges = [];
  const colors = registry.getColorMap();
  let stack = textmate.INITIAL;
  let offset = block.start;
  for (const line of block.body.split("\n")) {
    const text = line.endsWith("\r") ? line.slice(0, -1) : line;
    const { ruleStack, stoppedEarly, tokens } = grammar.tokenizeLine2(
      text,
      stack,
      50,
    );
    if (stoppedEarly)
      throw new Error(`TextMate tokenization timed out for ${block.language}.`);
    stack = ruleStack;
    for (let index = 0; index < tokens.length; index += 2) {
      const start = offset + tokens[index];
      const end =
        offset + Math.min(tokens[index + 2] ?? text.length, text.length);
      if (start >= end) continue;
      const metadata = tokens[index + 1];
      const color = colors[(metadata >>> foregroundOffset) & foregroundMask];
      const fontStyle = (metadata >>> fontStyleOffset) & fontStyleMask;
      let cursor = start;
      for (const hole of block.substitutions) {
        if (hole.end <= cursor) continue;
        if (hole.start >= end) break;
        if (cursor < hole.start)
          ranges.push({ color, end: hole.start, fontStyle, start: cursor });
        cursor = hole.end;
      }
      if (cursor < end) ranges.push({ color, end, fontStyle, start: cursor });
    }
    offset += line.length + 1;
  }
  return ranges;
}

export function registerEmbeddedHighlighting(
  context,
  connection,
  initialized,
  output,
) {
  const decorations = new Map();
  const jobs = new Map();
  let registry;
  let wasm;
  let closed = false;
  const scopes = new Map();
  const templatePath = context.asAbsolutePath(
    "syntaxes/templates.tmLanguage.json",
  );
  const selector = "editor.experimental.preferTreeSitter.";
  const themes = "workbench.colorTheme";
  const tokenColors = "editor.tokenColorCustomizations";

  async function createRegistry() {
    const extensions = vscode.extensions.all;
    wasm ??= fs
      .readFile(
        url.fileURLToPath(
          import.meta.resolve("vscode-oniguruma/release/onig.wasm"),
        ),
      )
      .then((bytes) => oniguruma.loadWASM(bytes));
    await wasm;
    const paths = getGrammarPaths(extensions);
    const injection = JSON.parse(await fs.readFile(templatePath, "utf8"));
    for (const rule of injection.patterns) {
      const scope = rule.patterns[0].include.split("#")[0];
      scopes.set(rule.contentName.slice("meta.embedded.block.".length), scope);
    }
    return new textmate.Registry({
      async loadGrammar(scope) {
        const file = paths.get(scope);
        return file
          ? textmate.parseRawGrammar(await fs.readFile(file, "utf8"), file)
          : null;
      },
      onigLib: Promise.resolve(oniguruma),
      theme: await getTheme(extensions),
    });
  }

  function clear(editor) {
    for (const decoration of decorations.values())
      editor.setDecorations(decoration, []);
  }

  function schedule(editor) {
    clearTimeout(jobs.get(editor));
    const { document } = editor;
    const semantic = usesInlineSemanticTokens(document);
    if (
      !vscode.workspace
        .getConfiguration(undefined, document)
        .get(`${selector}${document.languageId}`)
    ) {
      jobs.delete(editor);
      clear(editor);
      return;
    }
    const version = document.version;
    const timer = setTimeout(async () => {
      try {
        await initialized;
        const blocks = await connection.sendRequest(
          "commentSyntax/embeddedBlocks",
          {
            uri: document.uri.toString(),
            version,
          },
        );
        if (
          closed ||
          jobs.get(editor) !== timer ||
          document.version !== version
        )
          return;
        if (!blocks?.length) {
          clear(editor);
          return;
        }
        const activeRegistry = await (registry ??= createRegistry());
        const ranges = new Map();
        for (const block of blocks) {
          if (
            closed ||
            jobs.get(editor) !== timer ||
            document.version !== version
          )
            return;
          if (
            semantic &&
            (block.language === "javascript" || block.language === "typescript")
          )
            continue;
          try {
            const scope = scopes.get(block.language);
            if (!scope)
              throw new Error(`No TextMate scope for ${block.language}.`);
            const grammar = await activeRegistry.loadGrammar(scope);
            if (
              closed ||
              jobs.get(editor) !== timer ||
              document.version !== version
            )
              return;
            if (!grammar)
              throw new Error(`No TextMate grammar for ${block.language}.`);
            for (const token of resolveStyles(activeRegistry, grammar, block)) {
              const key = `${token.color}:${token.fontStyle}`;
              const group = ranges.get(key) ?? { ...token, ranges: [] };
              group.ranges.push(
                new vscode.Range(
                  document.positionAt(token.start),
                  document.positionAt(token.end),
                ),
              );
              ranges.set(key, group);
            }
          } catch (error) {
            output.appendLine(
              `Could not highlight ${block.language}: ${error}`,
            );
          }
        }
        if (
          closed ||
          jobs.get(editor) !== timer ||
          document.version !== version
        )
          return;
        for (const [key, group] of ranges) {
          if (!decorations.has(key)) {
            decorations.set(
              key,
              vscode.window.createTextEditorDecorationType({
                color: group.color,
                fontStyle: group.fontStyle & 1 ? "italic" : "normal",
                fontWeight: group.fontStyle & 2 ? "bold" : "normal",
                rangeBehavior: vscode.DecorationRangeBehavior.ClosedClosed,
                textDecoration:
                  [
                    group.fontStyle & 4 ? "underline" : "",
                    group.fontStyle & 8 ? "line-through" : "",
                  ]
                    .filter(Boolean)
                    .join(" ") || undefined,
              }),
            );
          }
        }
        for (const [key, decoration] of decorations)
          editor.setDecorations(decoration, ranges.get(key)?.ranges ?? []);
      } catch (error) {
        if (!closed && jobs.get(editor) === timer) {
          clear(editor);
          output.appendLine(`Could not highlight embedded templates: ${error}`);
        }
      } finally {
        if (jobs.get(editor) === timer) jobs.delete(editor);
      }
    }, 100);
    jobs.set(editor, timer);
  }

  function scheduleVisible(editors = vscode.window.visibleTextEditors) {
    for (const [editor, timer] of jobs) {
      if (editors.includes(editor)) continue;
      clearTimeout(timer);
      jobs.delete(editor);
    }
    for (const editor of editors) schedule(editor);
  }

  function resetTheme() {
    void registry?.then(
      (value) => value.dispose(),
      () => undefined,
    );
    registry = undefined;
    for (const decoration of decorations.values()) decoration.dispose();
    decorations.clear();
    scheduleVisible();
  }

  context.subscriptions.push(
    vscode.window.onDidChangeVisibleTextEditors(scheduleVisible),
    vscode.workspace.onDidChangeTextDocument(({ contentChanges, document }) => {
      if (!contentChanges.length) return;
      for (const editor of vscode.window.visibleTextEditors)
        if (editor.document === document) schedule(editor);
    }),
    vscode.window.onDidChangeActiveColorTheme(resetTheme),
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (
        event.affectsConfiguration(themes) ||
        event.affectsConfiguration(tokenColors)
      )
        resetTheme();
      else if (
        event.affectsConfiguration("editor.experimental.preferTreeSitter") ||
        event.affectsConfiguration(
          "commentSyntax.experimentalInlineSemanticTokens",
        )
      )
        scheduleVisible();
    }),
    {
      dispose() {
        closed = true;
        for (const timer of jobs.values()) clearTimeout(timer);
        jobs.clear();
        for (const decoration of decorations.values()) decoration.dispose();
        void registry?.then(
          (value) => value.dispose(),
          () => undefined,
        );
      },
    },
  );
  scheduleVisible();
}
