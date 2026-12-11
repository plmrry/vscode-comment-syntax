import assert from "node:assert/strict";
import vsce from "@vscode/vsce";

const files = await vsce.listFiles();

for (const file of [
  "node_modules/web-tree-sitter/package.json",
  "node_modules/web-tree-sitter/web-tree-sitter.js",
  "node_modules/web-tree-sitter/web-tree-sitter.wasm",
]) {
  assert.ok(files.includes(file), `Missing packaged runtime file: ${file}`);
}
