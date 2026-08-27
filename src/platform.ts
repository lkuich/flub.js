export interface DOMEnvironment {
  readonly document: Document;
  readonly Node: typeof Node;
  readonly Text: typeof Text;
  readonly mode?: "browser" | "static";
}

let activeEnvironment: DOMEnvironment | null = null;

function browserEnvironment(): DOMEnvironment {
  if (
    typeof document === "undefined" ||
    typeof Node === "undefined" ||
    typeof Text === "undefined"
  ) {
    throw new Error(
      "flub's DOM APIs require a browser document or an active DOM environment.",
    );
  }

  return { document, Node, Text, mode: "browser" };
}

export function getDOMEnvironment(): DOMEnvironment {
  return activeEnvironment ?? browserEnvironment();
}

export function getDocument(): Document {
  return getDOMEnvironment().document;
}

export function isDOMNode(value: unknown): value is Node {
  return value instanceof getDOMEnvironment().Node;
}

export function isTextNode(value: unknown): value is Text {
  return value instanceof getDOMEnvironment().Text;
}

export function isStaticRendering(): boolean {
  return activeEnvironment?.mode === "static";
}

export function withDOMEnvironment<T>(
  environment: DOMEnvironment,
  callback: () => T,
): T {
  const previousEnvironment = activeEnvironment;
  activeEnvironment = environment;

  try {
    return callback();
  } finally {
    activeEnvironment = previousEnvironment;
  }
}
