import assert from "node:assert/strict";
import childProcess from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import url from "node:url";
import {
  createMessageConnection,
  StreamMessageReader,
  StreamMessageWriter,
} from "vscode-jsonrpc/node";

void test(
  "routes all bundled language tags through one LSP server",
  { timeout: 30000 },
  async () => {
    const root = url.fileURLToPath(new URL("../", import.meta.url));
    const snippets = {
      bash: ["echo hello", "hello"],
      c: ["int count;", "count"],
      css: [".sample { color: red; }", "color"],
      go: ["package sample", "sample"],
      javascript: ["const sample = 1;", "sample"],
      markdown: ["**sample**", "sample"],
      pascal: ["program Sample; begin end.", "Sample"],
      ruby: ["puts 'sample'", "sample"],
      sql: ["SELECT sample FROM records;", "sample"],
      svelte: ["<p>sample</p>", "sample"],
      typescript: ["const sample: number = 1;", "sample"],
      yaml: ["sample: 1", "sample"],
    };
    const source = [
      'const value = /* rust */ `fn greet(name: &str) { println!("{name}"); }`;',
      "const native = /* cpp */ `int add(int left, int right) { return left + right; }`;",
      ...Object.entries(snippets).map(
        ([tag, [body]]) => `const ${tag}Example = /* ${tag} */ \`${body}\`;`,
      ),
      "const unrecognized = /* constructor */ `no_hover_here`;",
    ].join("\n");
    const server = childProcess.spawn(
      process.execPath,
      [path.join(root, "src/embedded-language-server.mjs")],
      { stdio: ["pipe", "pipe", "pipe"] },
    );
    const connection = createMessageConnection(
      new StreamMessageReader(server.stdout),
      new StreamMessageWriter(server.stdin),
    );
    let stderr = "";
    server.stderr.setEncoding("utf8").on("data", (chunk) => {
      stderr += chunk;
    });
    connection.listen();

    try {
      const initialization = await connection.sendRequest("initialize", {
        capabilities: {},
        processId: process.pid,
        rootUri: null,
      });
      assert.equal(initialization.capabilities.hoverProvider, true);
      await connection.sendNotification("initialized", {});
      const uri = "file:///test/embedded.js";
      await connection.sendNotification("textDocument/didOpen", {
        textDocument: {
          languageId: "javascript",
          text: source,
          uri,
          version: 1,
        },
      });

      const rustOffset = source.indexOf("greet");
      const rustHover = await connection.sendRequest("textDocument/hover", {
        position: positionAt(source, rustOffset),
        textDocument: { uri },
      });
      assert.match(rustHover.contents.value, /rust syntax/i);
      assert.match(rustHover.contents.value, /`identifier`/);
      assert.match(rustHover.contents.value, /fn greet/);
      assert.equal(rustHover.range.start.line, 0);

      const cppOffset = source.indexOf("add");
      const cppHover = await connection.sendRequest("textDocument/hover", {
        position: positionAt(source, cppOffset),
        textDocument: { uri },
      });
      assert.match(cppHover.contents.value, /cpp syntax/);
      assert.match(cppHover.contents.value, /`identifier`/);
      assert.match(cppHover.contents.value, /int add/);
      assert.equal(cppHover.range.start.line, 1);

      for (const [tag, [body, word]] of Object.entries(snippets)) {
        const offset = source.indexOf(body) + body.indexOf(word);
        const position = positionAt(source, offset);
        const hover = await connection.sendRequest("textDocument/hover", {
          position,
          textDocument: { uri },
        });
        assert.ok(hover, tag);
        assert.ok(hover.contents.value.startsWith(`**${tag} syntax**`), tag);
        assert.equal(hover.range.start.line, position.line, tag);
        if (tag === "markdown")
          assert.match(hover.contents.value, /`strong_emphasis`/);
      }

      const outsideHover = await connection.sendRequest("textDocument/hover", {
        position: positionAt(source, source.indexOf("const value")),
        textDocument: { uri },
      });
      assert.equal(outsideHover, null);
      assert.equal(
        await connection.sendRequest("textDocument/hover", {
          position: positionAt(source, source.indexOf("no_hover_here")),
          textDocument: { uri },
        }),
        null,
      );

      const fixtureLanguageIds = {
        ".cjs": "javascript",
        ".cts": "typescript",
        ".js": "javascript",
        ".jsx": "javascriptreact",
        ".mjs": "javascript",
        ".mts": "typescript",
        ".ts": "typescript",
        ".tsx": "typescriptreact",
      };
      const fixtures = new URL("./fixtures/", import.meta.url);
      for (const file of await fs.readdir(fixtures, { withFileTypes: true })) {
        if (!file.isFile()) continue;
        const languageId = fixtureLanguageIds[path.extname(file.name)];
        assert.ok(languageId, file.name);
        const fixture = new URL(file.name, fixtures);
        const text = await fs.readFile(fixture, "utf8");
        const uri = fixture.href;
        const offset = text.indexOf("fn ") + 3;
        assert.ok(offset > 2, file.name);
        const position = positionAt(text, offset);
        await connection.sendNotification("textDocument/didOpen", {
          textDocument: { languageId, text, uri, version: 1 },
        });
        const hover = await connection.sendRequest("textDocument/hover", {
          position,
          textDocument: { uri },
        });
        assert.match(hover?.contents.value ?? "", /rust syntax/, file.name);
        assert.equal(hover.range.start.line, position.line, file.name);
      }

      await connection.sendRequest("shutdown");
      await connection.sendNotification("exit");
      /** @type {Promise<void>} */
      const processExit = new Promise((resolve, reject) => {
        server.once("exit", (code) => {
          if (code === 0) resolve();
          else reject(new Error(`Server exited (${code}): ${stderr}`));
        });
      });
      await processExit;
    } finally {
      connection.dispose();
      if (server.exitCode === null) server.kill();
    }
  },
);

function positionAt(source, offset) {
  const prefix = source.slice(0, offset);
  const lineStart = prefix.lastIndexOf("\n") + 1;
  return {
    character: offset - lineStart,
    line: (prefix.match(/\n/g) ?? []).length,
  };
}
