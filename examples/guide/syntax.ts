import { Span } from "../../src/index.js";
import type { Child } from "../../src/index.js";

const keywords = new Set([
  "async",
  "await",
  "break",
  "case",
  "catch",
  "class",
  "const",
  "continue",
  "default",
  "do",
  "else",
  "export",
  "extends",
  "finally",
  "for",
  "from",
  "function",
  "if",
  "import",
  "in",
  "instanceof",
  "let",
  "new",
  "of",
  "return",
  "switch",
  "throw",
  "try",
  "typeof",
  "var",
  "while",
  "yield",
]);

const literals = new Set(["false", "null", "true", "undefined"]);
const builtins = new Set([
  "AbortController",
  "Date",
  "Error",
  "Promise",
  "console",
  "document",
]);

const tokenPattern =
  /\/\/[^\n]*|\/\*[\s\S]*?\*\/|`(?:\\[\s\S]|[^\\`])*`|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\b(?:0[xX][\dA-Fa-f]+|\d+(?:\.\d+)?)\b|[A-Za-z_$][\w$]*|=>|===|!==|==|!=|<=|>=|\?\?|\?\.|&&|\|\||\+\+|--|[+\-*/%=<>!?&|]/g;

type TokenType =
  | "builtin"
  | "comment"
  | "function"
  | "keyword"
  | "literal"
  | "number"
  | "operator"
  | "string";

function classifyToken(token: string, remainder: string): TokenType | null {
  if (token.startsWith("//") || token.startsWith("/*")) return "comment";

  const firstCharacter = token[0];
  if (firstCharacter && "\"'`".includes(firstCharacter)) return "string";
  if (keywords.has(token)) return "keyword";
  if (literals.has(token)) return "literal";
  if (/^\d/.test(token)) return "number";
  if (builtins.has(token)) return "builtin";
  if (/^[A-Za-z_$]/.test(token) && /^\s*\(/.test(remainder)) {
    return "function";
  }
  if (/^[^\w$]/.test(token)) return "operator";
  return null;
}

/**
 * Highlights the guide's small JavaScript and TypeScript samples. This is an
 * intentionally limited tokenizer, not a parser. It returns escaped flub
 * children instead of HTML so code samples cannot inject markup.
 */
export function highlightCode(code: string): Child[] {
  const children: Child[] = [];
  let cursor = 0;

  for (const match of code.matchAll(tokenPattern)) {
    const index = match.index ?? 0;
    if (index > cursor) children.push(code.slice(cursor, index));

    const token = match[0];
    const type = classifyToken(token, code.slice(index + token.length));
    children.push(
      type ? Span({ class: `token token--${type}`, children: token }) : token,
    );
    cursor = index + token.length;
  }

  if (cursor < code.length) children.push(code.slice(cursor));
  return children;
}
