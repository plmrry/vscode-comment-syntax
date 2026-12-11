import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import url from "node:url";
import vsce from "@vscode/vsce";
import { grammarPathsMap } from "../src/maps.mjs";

const files = await vsce.listFiles({
  packageManager: vsce.PackageManager.None,
});

for (const name of [
  "after-square.png",
  "after.mov",
  "after.png",
  "before-square.png",
  "before.mov",
  "before.png",
]) {
  const file = `preview-assets/${name}`;
  assert.ok(files.includes(file), `Missing packaged asset: ${file}`);
  assert.equal(
    import.meta.resolve(`vscode-comment-syntax/${file}`),
    new URL(`../${file}`, import.meta.url).href,
  );
}

for (const file of [
  "assets/licenses/vscode-jsonrpc/LICENSE",
  "assets/vscode-jsonrpc/package.json",
  "assets/vscode-jsonrpc/lib/node/main.js",
  "assets/vscode-jsonrpc/lib/common/api.js",
  "assets/web-tree-sitter/LICENSE",
  "assets/web-tree-sitter/web-tree-sitter.js",
  "assets/web-tree-sitter/web-tree-sitter.wasm",
  "syntaxes/substitutions.tmLanguage.json",
  "syntaxes/templates.tmLanguage.json",
  "syntaxes/tsx-substitutions.tmLanguage.json",
  "syntaxes/typescript-substitutions.tmLanguage.json",
  ...Object.values(grammarPathsMap),
  ...new Set(
    Object.values(grammarPathsMap).map(
      (file) => `${path.posix.dirname(file)}/LICENSE`,
    ),
  ),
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
  const { Language, Parser } = await import(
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
      const tree = parser.parse("");
      assert.ok(tree, `${grammar} returned no syntax tree`);
      tree.delete();
    } finally {
      parser.delete();
    }
  }
} finally {
  await fs.rm(directory, { force: true, recursive: true });
}
