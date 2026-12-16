import * as treeSitterVscode from "tree-sitter-vscode";
import * as vscode from "vscode";

//   const fakeWorkspace = {
//     getConfiguration(_): {
//       return {
//         get() {
//  retrun [
//       {
//           "lang": "xyz",
//           "parser": "/path/to/your/tree-sitter-xyz.wasm",
//           "highlights": "/path/to/your/highlights.scm",
//           "injections": "/path/to/your/injections.scm",
//           "semanticTokenTypeMappings": {
//               "constant": {
//                   "targetTokenModifiers": ["declaration", "readonly"],
//                   "targetTokenType": "variable"
//               },
//               "module": {
//                   "targetTokenType": "namespace"
//               },
//               "variable.member": {
//                   "targetTokenType": "property"
//               },
//               "variable.parameter": {
//                   "targetTokenType": "parameter"
//               }
//         }
//       }
//   ] }
//         }
//       }
//     }

export async function activate(context) {
  const output = vscode.window.createOutputChannel("Paul's Syntax Highlighter");

  output.appendLine("Activating Paul's Syntax Highlighter extension...");

  const fakeWorkspace = {
    getConfiguration(_) {
      return {
        get(_) {
          return [
            {
              folds: "./foo/bar/baz/folds.scm",
              highlights: "./foo/bar/baz/highlights.scm",
              injections: "./foo/bar/baz/injections.scm",
              injectOnly: false,
              lang: "rust",
              parser: "./foo/bar/baz/.wasm",
              semanticTokenTypeMappings: {
                constant: {
                  targetTokenModifiers: ["declaration", "readonly"],
                  targetTokenType: "variable",
                },
                module: {
                  targetTokenType: "namespace",
                },
                "variable.member": {
                  targetTokenType: "property",
                },
                "variable.parameter": {
                  targetTokenType: "parameter",
                },
              },
            },
          ];
        },
      };
    },
  };

  const languageConfigs = fakeWorkspace
    .getConfiguration()
    .get("languageConfigs");

  try {
    output.appendLine("Activating tree-sitter-vscode with language configs...");
    treeSitterVscode.activate(languageConfigs, context);
    output.appendLine("Successfully activated tree-sitter-vscode.");
  } catch (error) {
    output.appendLine(`Failed to parse language configs: ${error}.`);
    void vscode.window.showErrorMessage(
      `Failed to Parse language configs: ${error}.`,
    );
    return;
  }

  context.subscriptions.push(context);
}
