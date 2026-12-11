import fs from "node:fs/promises";
import { grammarPathsMap } from "../src/maps.mjs";

const jsonrpcSource = new URL(
  "../../",
  import.meta.resolve("vscode-jsonrpc/node"),
);
const jsonrpcDestination = new URL(
  "../assets/vscode-jsonrpc/",
  import.meta.url,
);
await fs.mkdir(jsonrpcDestination, { recursive: true });
await fs.writeFile(
  new URL("package.json", jsonrpcDestination),
  '{"type":"commonjs"}\n',
);
await fs.cp(
  new URL("lib/", jsonrpcSource),
  new URL("lib/", jsonrpcDestination),
  {
    filter: (source) => !source.endsWith(".d.ts"),
    recursive: true,
  },
);
await fs.writeFile(
  new URL("lib/node/main.d.ts", jsonrpcDestination),
  'export * from "vscode-jsonrpc/node";\n',
);

const runtimeSource = new URL(import.meta.resolve("web-tree-sitter"));
const runtimeDestination = new URL(
  "../assets/web-tree-sitter/",
  import.meta.url,
);

await fs.mkdir(runtimeDestination, { recursive: true });
for (const file of ["LICENSE", "web-tree-sitter.js", "web-tree-sitter.wasm"]) {
  await fs.copyFile(
    new URL(file, runtimeSource),
    new URL(file, runtimeDestination),
  );
}
await fs.writeFile(
  new URL("web-tree-sitter.d.ts", runtimeDestination),
  'export * from "web-tree-sitter";\n',
);

for (const file of Object.values(grammarPathsMap)) {
  await fs.access(new URL(`../${file}`, import.meta.url));
}

console.log("Copied runtime dependencies and verified active grammars.");
