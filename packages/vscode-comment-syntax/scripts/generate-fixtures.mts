import fs from "node:fs/promises";
import path from "node:path";
import url from "node:url";

const packageRoot = path.resolve(
  path.dirname(url.fileURLToPath(import.meta.url)),
  "..",
);
const languageDirectory = path.join(packageRoot, "test", "languages");
const fixtureDirectory = path.join(packageRoot, "test", "fixtures");
const marker = "/** INSERT_HERE **/";
const hosts = [
  { extensions: ["js", "cjs", "mjs", "jsx"], language: "javascript" },
  { extensions: ["ts", "cts", "mts", "tsx"], language: "typescript" },
];
const snippetExtensions = new Set([
  ".c",
  ".cjs",
  ".cpp",
  ".css",
  ".cts",
  ".go",
  ".js",
  ".jsx",
  ".md",
  ".mjs",
  ".mts",
  ".py",
  ".rb",
  ".rs",
  ".sh",
  ".sql",
  ".svelte",
  ".ts",
  ".tsx",
  ".yaml",
]);

function escapeTemplateContent(content: string) {
  return content
    .replaceAll("\\", "\\\\")
    .replaceAll("`", "\\`")
    .replaceAll("${", "\\${");
}

async function main() {
  const entries = await fs.readdir(languageDirectory, { withFileTypes: true });
  const snippetsByTag = new Map();
  for (const entry of entries) {
    if (!entry.isFile() || !snippetExtensions.has(path.extname(entry.name)))
      continue;
    const tag = path.basename(entry.name, path.extname(entry.name));
    const preferredExtension =
      tag === "javascript" ? ".js" : tag === "typescript" ? ".ts" : undefined;
    const current = snippetsByTag.get(tag);
    if (!current || path.extname(entry.name) === preferredExtension)
      snippetsByTag.set(tag, entry);
  }
  const snippets = await Promise.all(
    [...snippetsByTag.values()].map(async (entry) => {
      const content = await fs.readFile(
        path.join(languageDirectory, entry.name),
        "utf8",
      );
      if (content.split(marker).length > 2)
        throw new Error(`${entry.name} contains multiple insertion markers.`);
      return {
        content: content
          .replaceAll(`${marker}\r\n`, "")
          .replaceAll(`${marker}\n`, "")
          .replaceAll(marker, ""),
        tag: path.basename(entry.name, path.extname(entry.name)),
      };
    }),
  );
  if (!snippets.length) throw new Error("No language snippets were found.");

  await fs.mkdir(fixtureDirectory, { recursive: true });
  let generated = 0;
  for (const host of hosts) {
    for (const extension of host.extensions) {
      const hostPath = path.join(
        languageDirectory,
        `${host.language}.${extension}`,
      );
      const template = await fs.readFile(hostPath, "utf8");
      if (template.split(marker).length !== 2)
        throw new Error(
          `${hostPath} must contain exactly one insertion marker.`,
        );

      for (const snippet of snippets) {
        const content = snippet.content.replace(/\r?\n+$/, "");
        const insertion = `const _${snippet.tag} = /* ${snippet.tag} */ \`\n${escapeTemplateContent(content)}\n\`;`;
        const fixture = template.replace(marker, insertion);
        const destination = path.join(
          fixtureDirectory,
          `${host.language}-${snippet.tag}.${extension}`,
        );
        await fs.writeFile(
          destination,
          extension === "js" ? `${fixture}\nexport {};\n` : fixture,
        );
        generated++;
      }
    }
  }
  process.stdout.write(
    `Generated ${generated} fixtures in ${fixtureDirectory}\n`,
  );
}

await main();
