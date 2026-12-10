export const baseColorMap = {
  chartsBlue: "charts.blue",
  chartsGreen: "charts.green",
  chartsOrange: "charts.orange",
  chartsPurple: "charts.purple",
  chartsRed: "charts.red",
  chartsYellow: "charts.yellow",
  terminalAnsiBlue: "terminal.ansiBlue",
  terminalAnsiBrightBlue: "terminal.ansiBrightBlue",
  terminalAnsiBrightCyan: "terminal.ansiBrightCyan",
  terminalAnsiBrightGreen: "terminal.ansiBrightGreen",
  terminalAnsiBrightMagenta: "terminal.ansiBrightMagenta",
  terminalAnsiBrightRed: "terminal.ansiBrightRed",
  terminalAnsiBrightYellow: "terminal.ansiBrightYellow",
  terminalAnsiCyan: "terminal.ansiCyan",
  terminalAnsiGreen: "terminal.ansiGreen",
  terminalAnsiMagenta: "terminal.ansiMagenta",
  terminalAnsiRed: "terminal.ansiRed",
  terminalAnsiYellow: "terminal.ansiYellow",
  textLinkActiveForeground: "textLink.activeForeground",
  textLinkForeground: "textLink.foreground",
};

export const syntaxColorMap = {
  c: {
    "(call_expression) @call_expression": baseColorMap.terminalAnsiBrightCyan,
    "(field_identifier) @field_identifier": baseColorMap.chartsPurple,
    "(for_statement) @for_statement": baseColorMap.chartsOrange,
    "(function_definition (storage_class_specifier) @static_storage)":
      baseColorMap.terminalAnsiBrightGreen,
    "(function_definition declarator: (function_declarator declarator: (identifier) @function_name))":
      baseColorMap.terminalAnsiBrightYellow,
    "(number_literal) @number_literal": baseColorMap.terminalAnsiBrightMagenta,
    "(parameter_declaration declarator: (identifier) @parameter_name)":
      baseColorMap.terminalAnsiBrightBlue,
    "(parameter_declaration declarator: (pointer_declarator declarator: (identifier) @pointer_parameter_name))":
      baseColorMap.terminalAnsiBrightBlue,
    "(parameter_declaration type: (type_identifier) @parameter_type)":
      baseColorMap.terminalAnsiBrightBlue,
    "(preproc_include) @preproc_include": baseColorMap.textLinkForeground,
    "(primitive_type) @primitive_type": baseColorMap.terminalAnsiBrightGreen,
    "(return_statement) @return_statement": baseColorMap.terminalAnsiBrightRed,
    "(string_literal) @string_literal": baseColorMap.chartsGreen,
    "(struct_specifier) @struct_specifier": baseColorMap.chartsBlue,
    "(system_lib_string) @system_lib_string": baseColorMap.terminalAnsiCyan,
    "(type_definition) @type_definition": baseColorMap.chartsYellow,
  },
  markdown: {
    "[(atx_heading) (setext_heading)] @heading":
      baseColorMap.terminalAnsiBrightYellow,
    "[(block_quote_marker) (list_marker_dot) (list_marker_minus) (list_marker_parenthesis) (list_marker_plus) (list_marker_star)] @marker":
      baseColorMap.chartsOrange,
    "[(code_fence_content) (indented_code_block)] @code":
      baseColorMap.chartsGreen,
    "[(fenced_code_block_delimiter) (info_string)] @fence":
      baseColorMap.chartsPurple,
  },
  markdownInline: {
    "(code_span) @code": baseColorMap.chartsGreen,
    "(emphasis) @emphasis": baseColorMap.chartsOrange,
    "(link_destination) @destination": baseColorMap.terminalAnsiBrightCyan,
    "(link_text) @link": baseColorMap.textLinkForeground,
    "(strong_emphasis) @strong": baseColorMap.terminalAnsiBrightMagenta,
  },
};

export const grammarPathsMap = {
  c: "node_modules/tree-sitter-c/tree-sitter-c.wasm",
  markdown: "assets/markdown/tree-sitter-markdown.wasm",
  markdownInline: "assets/markdown/tree-sitter-markdown_inline.wasm",
};
