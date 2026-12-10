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
  bash: {
    "(command_name) @command": baseColorMap.terminalAnsiBrightCyan,
    "(comment) @comment": baseColorMap.terminalAnsiGreen,
    "(function_definition name: (word) @function_name)":
      baseColorMap.terminalAnsiBrightYellow,
    "(variable_name) @variable": baseColorMap.terminalAnsiBrightBlue,
    '["for" "in" "do" "done" "if" "then" "else" "fi"] @keyword':
      baseColorMap.chartsOrange,
    "[(raw_string) (string_content)] @string": baseColorMap.chartsGreen,
  },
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
  cpp: {
    "(call_expression function: (identifier) @call)":
      baseColorMap.terminalAnsiBrightCyan,
    "(comment) @comment": baseColorMap.terminalAnsiGreen,
    "(field_identifier) @field": baseColorMap.chartsPurple,
    "(function_declarator declarator: (identifier) @function_name)":
      baseColorMap.terminalAnsiBrightYellow,
    "(number_literal) @number": baseColorMap.terminalAnsiBrightMagenta,
    "(system_lib_string) @include": baseColorMap.textLinkForeground,
    '["struct" "const" "for" "return"] @keyword': baseColorMap.chartsOrange,
    "[(primitive_type) (type_identifier)] @type":
      baseColorMap.terminalAnsiBrightGreen,
    "[(string_literal) (char_literal) (raw_string_literal)] @string":
      baseColorMap.chartsGreen,
  },
  css: {
    "(class_name) @class": baseColorMap.terminalAnsiBrightYellow,
    "(comment) @comment": baseColorMap.terminalAnsiGreen,
    "(function_name) @function": baseColorMap.terminalAnsiBrightCyan,
    "(property_name) @property": baseColorMap.terminalAnsiBrightBlue,
    "(pseudo_class_selector (class_name) @pseudo_class)":
      baseColorMap.terminalAnsiBrightYellow,
    '["@media" "@supports"] @at_rule': baseColorMap.chartsOrange,
    "[(color_value) (integer_value) (float_value)] @value":
      baseColorMap.terminalAnsiBrightMagenta,
    "[(plain_value) (string_value)] @text": baseColorMap.chartsGreen,
  },
  go: {
    "(call_expression function: (identifier) @call)":
      baseColorMap.terminalAnsiBrightCyan,
    "(call_expression function: (selector_expression field: (field_identifier) @qualified_call))":
      baseColorMap.terminalAnsiBrightCyan,
    "(comment) @comment": baseColorMap.terminalAnsiGreen,
    "(function_declaration name: (identifier) @function_name)":
      baseColorMap.terminalAnsiBrightYellow,
    "(method_declaration name: (field_identifier) @method_name)":
      baseColorMap.terminalAnsiBrightYellow,
    "(parameter_declaration name: (identifier) @parameter)":
      baseColorMap.terminalAnsiBrightBlue,
    "(type_identifier) @type": baseColorMap.terminalAnsiBrightGreen,
    '["package" "import" "type" "struct" "func" "const" "var" "return" "for" "range" "if" "else" "defer"] @keyword':
      baseColorMap.chartsOrange,
    "[(int_literal) (float_literal)] @number":
      baseColorMap.terminalAnsiBrightMagenta,
    "[(interpreted_string_literal) (raw_string_literal) (rune_literal)] @string":
      baseColorMap.chartsGreen,
  },
  javascript: {
    "(call_expression function: (identifier) @call)":
      baseColorMap.terminalAnsiBrightCyan,
    "(call_expression function: (member_expression property: (property_identifier) @member_call))":
      baseColorMap.terminalAnsiBrightCyan,
    "(comment) @comment": baseColorMap.terminalAnsiGreen,
    "(function_declaration name: (identifier) @function_name)":
      baseColorMap.terminalAnsiBrightYellow,
    "(number) @number": baseColorMap.terminalAnsiBrightMagenta,
    "(variable_declarator name: (identifier) @variable)":
      baseColorMap.terminalAnsiBrightBlue,
    '["const" "let" "function" "return" "for" "if" "else"] @keyword':
      baseColorMap.chartsOrange,
    "[(string) (string_fragment)] @string": baseColorMap.chartsGreen,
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
  pascal: {
    "(comment) @comment": baseColorMap.terminalAnsiGreen,
    "(declArg name: (identifier) @parameter)":
      baseColorMap.terminalAnsiBrightBlue,
    "(declConst name: (identifier) @constant)": baseColorMap.chartsPurple,
    "(declProc name: (identifier) @function_name)":
      baseColorMap.terminalAnsiBrightYellow,
    "(exprCall entity: (identifier) @call)":
      baseColorMap.terminalAnsiBrightCyan,
    "(literalNumber) @number": baseColorMap.terminalAnsiBrightMagenta,
    "(literalString) @string": baseColorMap.chartsGreen,
    "(moduleName) @module": baseColorMap.textLinkForeground,
    "(typeref) @type": baseColorMap.terminalAnsiBrightGreen,
    "[(kProgram) (kUses) (kConst) (kVar) (kType) (kArray) (kOf) (kFunction) (kProcedure) (kBegin) (kEnd) (kEndDot) (kFor) (kTo) (kDownto) (kDo) (kIf) (kThen) (kElse)] @keyword":
      baseColorMap.chartsOrange,
  },
  ruby: {
    "(call method: (identifier) @call)": baseColorMap.terminalAnsiBrightCyan,
    "(comment) @comment": baseColorMap.terminalAnsiGreen,
    "(constant) @constant": baseColorMap.chartsPurple,
    "(method_parameters (identifier) @parameter)":
      baseColorMap.terminalAnsiBrightBlue,
    "(method name: (identifier) @method_name)":
      baseColorMap.terminalAnsiBrightYellow,
    "(string_content) @string": baseColorMap.chartsGreen,
    '["def" "class" "module" "end" "do" "if" "else" "elsif" "unless" "return" "yield"] @keyword':
      baseColorMap.chartsOrange,
    "[(integer) (float)] @number": baseColorMap.terminalAnsiBrightMagenta,
  },
  rust: {
    "(call_expression function: (identifier) @call)":
      baseColorMap.terminalAnsiBrightCyan,
    "(field_identifier) @field": baseColorMap.chartsPurple,
    "(function_item name: (identifier) @function_name)":
      baseColorMap.terminalAnsiBrightYellow,
    "(macro_invocation macro: (identifier) @macro)": baseColorMap.chartsPurple,
    "(parameter pattern: (identifier) @parameter)":
      baseColorMap.terminalAnsiBrightBlue,
    "[(integer_literal) (float_literal)] @number":
      baseColorMap.terminalAnsiBrightMagenta,
    "[(line_comment) (block_comment)] @comment": baseColorMap.terminalAnsiGreen,
    '[(mutable_specifier) "fn" "let" "pub" "use" "struct" "impl" "for" "in" "if" "else" "match" "return"] @keyword':
      baseColorMap.chartsOrange,
    "[(primitive_type) (type_identifier)] @type":
      baseColorMap.terminalAnsiBrightGreen,
    "[(string_literal) (raw_string_literal) (char_literal)] @string":
      baseColorMap.chartsGreen,
  },
  sql: {
    "(field (identifier) @field)": baseColorMap.terminalAnsiBrightBlue,
    "(literal) @literal": baseColorMap.chartsGreen,
    "(relation (object_reference (identifier) @relation))":
      baseColorMap.terminalAnsiBrightCyan,
    "[(keyword_select) (keyword_from) (keyword_left) (keyword_join) (keyword_on) (keyword_and) (keyword_where) (keyword_group) (keyword_by) (keyword_order) (keyword_desc) (keyword_limit)] @keyword":
      baseColorMap.chartsOrange,
  },
  svelte: {
    "(attribute_name) @attribute": baseColorMap.terminalAnsiBrightBlue,
    "(each_statement) @each_block": baseColorMap.chartsOrange,
    "(element (start_tag (tag_name) @tag))":
      baseColorMap.terminalAnsiBrightCyan,
    "(expression) @expression": baseColorMap.terminalAnsiBrightMagenta,
    "(if_statement) @if_block": baseColorMap.chartsOrange,
    "(raw_text) @raw_text": baseColorMap.chartsGreen,
    "(script_element) @script": baseColorMap.chartsPurple,
    "(style_element) @style": baseColorMap.chartsPurple,
    "(tag_name) @tag_name": baseColorMap.terminalAnsiBrightCyan,
  },
  svelteCss: {
    "(class_name) @class": baseColorMap.terminalAnsiBrightYellow,
    "(comment) @comment": baseColorMap.terminalAnsiGreen,
    "(function_name) @function": baseColorMap.terminalAnsiBrightCyan,
    "(property_name) @property": baseColorMap.terminalAnsiBrightBlue,
    "[(color_value) (integer_value) (float_value)] @value":
      baseColorMap.terminalAnsiBrightMagenta,
    "[(plain_value) (string_value)] @text": baseColorMap.chartsGreen,
  },
  svelteJavascript: {
    "(call_expression function: (identifier) @call)":
      baseColorMap.terminalAnsiBrightCyan,
    "(comment) @comment": baseColorMap.terminalAnsiGreen,
    "(function_declaration name: (identifier) @function_name)":
      baseColorMap.terminalAnsiBrightYellow,
    "(number) @number": baseColorMap.terminalAnsiBrightMagenta,
    "(variable_declarator name: (identifier) @variable)":
      baseColorMap.terminalAnsiBrightBlue,
    '["const" "let" "function" "return" "for" "if" "else"] @keyword':
      baseColorMap.chartsOrange,
    "[(string) (string_fragment)] @string": baseColorMap.chartsGreen,
  },
  svelteTypescript: {
    "(call_expression function: (identifier) @call)":
      baseColorMap.terminalAnsiBrightCyan,
    "(comment) @comment": baseColorMap.terminalAnsiGreen,
    "(function_declaration name: (identifier) @function_name)":
      baseColorMap.terminalAnsiBrightYellow,
    "(number) @number": baseColorMap.terminalAnsiBrightMagenta,
    "(variable_declarator name: (identifier) @variable)":
      baseColorMap.terminalAnsiBrightBlue,
    '["type" "interface" "const" "let" "function" "return" "for" "if" "else"] @keyword':
      baseColorMap.chartsOrange,
    "[(predefined_type) (type_identifier)] @type":
      baseColorMap.terminalAnsiBrightGreen,
    "[(string) (string_fragment)] @string": baseColorMap.chartsGreen,
  },
  typescript: {
    "(call_expression function: (identifier) @call)":
      baseColorMap.terminalAnsiBrightCyan,
    "(call_expression function: (member_expression property: (property_identifier) @member_call))":
      baseColorMap.terminalAnsiBrightCyan,
    "(comment) @comment": baseColorMap.terminalAnsiGreen,
    "(function_declaration name: (identifier) @function_name)":
      baseColorMap.terminalAnsiBrightYellow,
    "(number) @number": baseColorMap.terminalAnsiBrightMagenta,
    "(variable_declarator name: (identifier) @variable)":
      baseColorMap.terminalAnsiBrightBlue,
    '["type" "interface" "const" "let" "function" "return" "for" "if" "else"] @keyword':
      baseColorMap.chartsOrange,
    "[(predefined_type) (type_identifier)] @type":
      baseColorMap.terminalAnsiBrightGreen,
    "[(string) (string_fragment)] @string": baseColorMap.chartsGreen,
  },
  yaml: {
    "(block_mapping_pair key: (flow_node) @block_key)":
      baseColorMap.terminalAnsiBrightYellow,
    "(block_mapping_pair value: (flow_node (plain_scalar (string_scalar) @string)))":
      baseColorMap.chartsGreen,
    "(comment) @comment": baseColorMap.terminalAnsiGreen,
    "(flow_pair key: (flow_node) @flow_key)":
      baseColorMap.terminalAnsiBrightYellow,
    "[(boolean_scalar) (null_scalar)] @constant": baseColorMap.chartsPurple,
    "[(double_quote_scalar) (single_quote_scalar) (block_scalar)] @quoted":
      baseColorMap.chartsGreen,
    "[(integer_scalar) (float_scalar)] @number":
      baseColorMap.terminalAnsiBrightMagenta,
  },
};

export const grammarPathsMap = {
  bash: "assets/bash/tree-sitter-bash.wasm",
  c: "node_modules/tree-sitter-c/tree-sitter-c.wasm",
  cpp: "assets/cpp/tree-sitter-cpp.wasm",
  css: "assets/css/tree-sitter-css.wasm",
  go: "assets/go/tree-sitter-go.wasm",
  javascript: "assets/javascript/tree-sitter-javascript.wasm",
  markdown: "assets/markdown/tree-sitter-markdown.wasm",
  markdownInline: "assets/markdown/tree-sitter-markdown_inline.wasm",
  pascal: "assets/pascal/tree-sitter-pascal.wasm",
  ruby: "assets/ruby/tree-sitter-ruby.wasm",
  rust: "assets/rust/tree-sitter-rust.wasm",
  sql: "assets/sql/tree-sitter-sql.wasm",
  svelte: "assets/svelte/tree-sitter-svelte.wasm",
  svelteCss: "assets/css/tree-sitter-css.wasm",
  svelteJavascript: "assets/javascript/tree-sitter-javascript.wasm",
  svelteTypescript: "assets/typescript/tree-sitter-typescript.wasm",
  typescript: "assets/typescript/tree-sitter-typescript.wasm",
  yaml: "assets/yaml/tree-sitter-yaml.wasm",
};
