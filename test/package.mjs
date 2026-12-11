import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import url from "node:url";
import vsce from "@vscode/vsce";
import { grammarPathsMap, syntaxColorMap } from "../src/maps.mjs";

const files = await vsce.listFiles();

for (const file of [
  "assets/c/LICENSE",
  "assets/web-tree-sitter/LICENSE",
  "assets/web-tree-sitter/web-tree-sitter.js",
  "assets/web-tree-sitter/web-tree-sitter.wasm",
  ...Object.values(grammarPathsMap),
]) {
  assert.ok(files.includes(file), `Missing packaged asset: ${file}`);
}

const directory = await fs.mkdtemp(path.join(os.tmpdir(), "comment-syntax-"));
try {
  await fs.cp(
    new URL("../assets/web-tree-sitter/", import.meta.url),
    directory,
    { recursive: true },
  );
  const { Language, Parser, Query } = await import(
    url.pathToFileURL(path.join(directory, "web-tree-sitter.js")).href
  );
  await Parser.init();
  for (const [grammar, file] of Object.entries(grammarPathsMap)) {
    const language = await Language.load(
      url.fileURLToPath(new URL(`../${file}`, import.meta.url)),
    );
    const parser = new Parser();
    try {
      parser.setLanguage(language);
      const query = new Query(
        language,
        Object.keys(syntaxColorMap[grammar]).join("\n"),
      );
      try {
        const tree = parser.parse("");
        assert.ok(tree, `${grammar} returned no syntax tree`);
        tree.delete();
      } finally {
        query.delete();
      }
    } finally {
      parser.delete();
    }
  }
} finally {
  await fs.rm(directory, { force: true, recursive: true });
}
