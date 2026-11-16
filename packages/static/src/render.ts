import { createRoot, normalizeChild, type Component } from "flub.js";
import { withDOMEnvironment } from "flub.js/static-adapter";
import { parseHTML } from "linkedom";

const MARKERS = new Set([
  "flub",
  "/flub",
  "flub-error-boundary",
  "/flub-error-boundary",
  "flub-for",
  "/flub-for",
  "flub-portal",
  "flub-portal-root",
  "/flub-portal-root",
  "flub-root",
  "/flub-root",
  "flub-show",
  "/flub-show",
]);

function removeMarkers(node: Node): void {
  for (const child of [...node.childNodes]) {
    if (child.nodeType === 8 && MARKERS.has(child.nodeValue ?? "")) {
      child.parentNode?.removeChild(child);
    } else {
      removeMarkers(child);
    }
  }
}

/** Renders a flub component's initial DOM to an HTML string. */
export function renderToString<P>(component: Component<P>, props: P): string;
export function renderToString(component: Component<void>): string;
export function renderToString<P>(component: Component<P>, props?: P): string {
  const { document, window } = parseHTML(
    "<!doctype html><html><head></head><body></body></html>",
  );
  const environment = {
    document: document as unknown as Document,
    Node: window.Node as unknown as typeof Node,
    Text: window.Text as unknown as typeof Text,
    mode: "static" as const,
  };

  return withDOMEnvironment(environment, () =>
    createRoot((dispose) => {
      const container = environment.document.createElement("div");

      try {
        const child = (component as (value: P | undefined) => Node)(props);
        container.appendChild(normalizeChild(child));
        removeMarkers(container);
        return container.innerHTML;
      } finally {
        dispose();
      }
    }),
  );
}
