import { Div, Span, Text, element } from "flub.js";
import { FrameworkMap } from "../framework-map.js";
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
    children: [
      Div({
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
      Div({
        class: "split-grid static-rendering",
        children: [
          Div({
            class: "prose-stack",
            children: [
              Text({ class: "overline", children: "Optional build step" }),
              element("h3", { children: "Start with static HTML." }),
              Text({
                children:
                  "@flub/static can render selected pages during a Vite build. Normal mount() applications do not change.",
              }),
              Text({
                children:
                  "Add enhance() for behavior on existing nodes, or mount independent interactive islands. No hydration pass is required.",
              }),
            ],
          }),
          CodeBlock({
            label: "vite.config.ts + page.ts",
            code: snippets.staticRendering,
          }),
        ],
      }),
      FrameworkMap(),
    ],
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
