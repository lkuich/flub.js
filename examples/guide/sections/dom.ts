import { Div, Span, Text, element } from "../../../src/index.js";
import { snippets } from "../snippets.js";
import { CodeBlock, Section } from "../ui.js";

export function DomSection() {
  return Section({
    id: "dom",
    number: "03",
    eyebrow: "Direct rendering",
    title: "Updates go directly to the DOM.",
    intro:
      "Elements are native immediately. Reactive bindings preserve node identity, focus, selection, and browser state.",
    children: Div({
      class: "diagram-layout",
      children: [
        ArchitectureDiagram(),
        Div({
          class: "prose-stack",
          children: [
            Text({
              children:
                "A signal updates its dependent text, property, class, style, or structural region.",
            }),
            element("ul", {
              class: "check-list",
              children: [
                element("li", {
                  children: "Native boolean and form-control properties",
                }),
                element("li", { children: "Namespace-correct SVG" }),
                element("li", {
                  children: "Event listeners with deterministic cleanup",
                }),
                element("li", {
                  children: "Raw innerHTML intentionally rejected",
                }),
              ],
            }),
            CodeBlock({ label: "bindings.ts", code: snippets.bindings }),
          ],
        }),
      ],
    }),
  });
}

function ArchitectureDiagram() {
  return Div({
    class: "architecture",
    children: [
      Text({ class: "architecture__caption", children: "Update path / 01" }),
      DiagramNode("count.set(2)", "source", "acid"),
      Span({ class: "diagram-arrow", children: "↓ notify" }),
      DiagramNode("() => `Count: ${count()}`", "accessor", "paper"),
      Span({ class: "diagram-arrow", children: "↓ mutate" }),
      DiagramNode('Text.data = "Count: 2"', "native node", "orange"),
      Text({
        class: "architecture__note",
        children: "One dependency, one DOM write.",
      }),
    ],
  });
}

function DiagramNode(
  value: string,
  label: string,
  tone: "acid" | "orange" | "paper",
) {
  return Div({
    class: `diagram-node diagram-node--${tone}`,
    children: [
      element("small", { children: label }),
      element("code", { children: value }),
    ],
  });
}
