import {
  Btn,
  Div,
  ErrorBoundary,
  Show,
  Span,
  Text,
  element,
  resource,
  signal,
} from "../../../src/index.js";
import { snippets } from "../snippets.js";
import { CodeBlock, Section, errorMessage } from "../ui.js";

interface ResourceResult {
  readonly term: string;
  readonly request: number;
  readonly latency: number;
}

export function AsyncSection() {
  return Section({
    id: "async",
    number: "05",
    eyebrow: "Async + containment",
    title: "Async state and error containment.",
    intro:
      "Resources expose loading, value, and error state. Boundaries replace failed owned subtrees.",
    tone: "acid",
    children: Div({
      class: "split-grid split-grid--demo",
      children: [
        ResourceDemo(),
        Div({
          class: "prose-stack",
          children: [
            CodeBlock({ label: "resource.ts", code: snippets.resource }),
            BoundaryDemo(),
          ],
        }),
      ],
    }),
  });
}

function ResourceDemo() {
  const query = signal("signals");
  let requestNumber = 0;

  const renderPanel = () => {
    const result = resource(
      query,
      (term, { signal: abortSignal }) =>
        new Promise<ResourceResult>((resolve, reject) => {
          const request = ++requestNumber;
          const delay = 420 + term.length * 35;
          const timer = setTimeout(() => {
            if (term === "break") {
              reject(new Error("The field request failed on purpose."));
            } else {
              resolve({ term, request, latency: delay });
            }
          }, delay);
          abortSignal.addEventListener(
            "abort",
            () => {
              clearTimeout(timer);
              reject(abortSignal.reason);
            },
            { once: true },
          );
        }),
    );

    return Div({
      class: "resource-lab live-card",
      children: [
        Div({
          class: "live-card__head",
          children: [
            Text({ class: "live-label", children: "Abortable resource" }),
            Span({
              class: () =>
                `request-state${result.loading() ? " is-loading" : ""}`,
              children: () => (result.loading() ? "loading" : "settled"),
            }),
          ],
        }),
        Div({
          class: "resource-picks",
          children: ["signals", "owners", "real DOM"].map((term) =>
            Btn({
              class: () => (query() === term ? "is-selected" : ""),
              onClick: () => query.set(term),
              children: term,
            }),
          ),
        }),
        Div({
          class: "resource-screen",
          "aria-live": "polite",
          children: [
            Show(result.loading, () =>
              Div({ class: "scan-line", children: "fetching field note…" }),
            ),
            element("output", {
              children: () => {
                const value = result.value();
                return value
                  ? [
                      element("strong", { children: value.term }),
                      Span({
                        children: `request #${value.request} · ${value.latency}ms`,
                      }),
                    ]
                  : "Waiting for data";
              },
            }),
          ],
        }),
        Btn({
          class: "danger-link",
          onClick: () => query.set("break"),
          children: "Simulate a failed request ↗",
        }),
      ],
    });
  };

  return ErrorBoundary({
    children: renderPanel,
    fallback: (error, reset) =>
      Div({
        class: "boundary-fallback live-card",
        children: [
          Span({ children: "CONTAINED" }),
          Text({ as: "h3", children: errorMessage(error) }),
          Text({ children: "Only this subtree failed." }),
          Btn({
            onClick: () => {
              query.set("signals");
              reset();
            },
            children: "Reset subtree",
          }),
        ],
      }),
  });
}

function BoundaryDemo() {
  const explode = signal(false);
  return ErrorBoundary({
    children: () =>
      Div({
        class: "boundary-mini",
        children: [
          Div({
            children: () => {
              if (explode()) throw new Error("A reactive binding misbehaved.");
              return [
                element("strong", { children: "Boundary armed" }),
                Span({ children: "Failure replaces this owned subtree." }),
              ];
            },
          }),
          Btn({
            onClick: () => explode.set(true),
            children: "Trigger render error",
          }),
        ],
      }),
    fallback: (error, reset) =>
      Div({
        class: "boundary-mini boundary-mini--failed",
        children: [
          Text({ children: errorMessage(error) }),
          Btn({
            onClick: () => {
              explode.set(false);
              reset();
            },
            children: "Recover",
          }),
        ],
      }),
  });
}
