import { Div, Text, element } from "../../../src/index.js";
import { snippets } from "../snippets.js";
import { CodeBlock, Section } from "../ui.js";

export function ReactivitySection() {
  return Section({
    id: "reactivity",
    number: "02",
    eyebrow: "Fine-grained state",
    title: "Signals track dependencies.",
    intro:
      "Reads subscribe. Writes notify. Effects batch into a microtask; computed values stay lazy.",
    tone: "ink",
    children: Div({
      class: "reactivity-layout",
      children: [
        Div({
          class: "concept-grid",
          children: [
            ConceptCard("signal", "Callable state with set, update, and peek."),
            ConceptCard("computed", "Lazy, cached derived state."),
            ConceptCard("effect", "Owned work with cleanup before reruns."),
            ConceptCard("batch", "Multiple writes, one flush."),
          ],
        }),
        Div({
          class: "wide-code",
          children: CodeBlock({
            label: "reactivity.ts",
            code: snippets.reactivity,
            dark: true,
          }),
        }),
      ],
    }),
  });
}

function ConceptCard(name: string, description: string) {
  return Div({
    class: "concept-card",
    children: [
      element("code", { children: `${name}()` }),
      Text({ children: description }),
    ],
  });
}
