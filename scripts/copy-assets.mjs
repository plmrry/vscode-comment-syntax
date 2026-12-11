import fs from "node:fs/promises";
import { grammarPathsMap } from "../src/maps.mjs";

const runtimeSource = new URL(import.meta.resolve("web-tree-sitter"));
const runtimeDestination = new URL(
  "../assets/web-tree-sitter/",
  import.meta.url,
);
const cSource = new URL(
  import.meta.resolve("tree-sitter-c/tree-sitter-c.wasm"),
);
const cDestination = new URL(`../${grammarPathsMap.c}`, import.meta.url);

await fs.mkdir(runtimeDestination, { recursive: true });
for (const file of [
  "LICENSE",
  "web-tree-sitter.js",
  "web-tree-sitter.wasm",
]) {
  await fs.copyFile(
    new URL(file, runtimeSource),
    new URL(file, runtimeDestination),
  );
}
await fs.writeFile(
  new URL("web-tree-sitter.d.ts", runtimeDestination),
  'export * from "web-tree-sitter";\n',
);

await fs.mkdir(new URL("./", cDestination), { recursive: true });
await fs.copyFile(cSource, cDestination);
await fs.copyFile(
  new URL("LICENSE", cSource),
  new URL("LICENSE", cDestination),
);

for (const file of Object.values(grammarPathsMap)) {
  await fs.access(new URL(`../${file}`, import.meta.url));
}

console.log("Copied Tree-sitter runtime and C grammar into assets.");
