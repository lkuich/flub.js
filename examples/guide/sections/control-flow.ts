import {
  Btn,
  Div,
  For,
  Span,
  Text,
  element,
  signal,
} from "../../../src/index.js";
import { snippets } from "../snippets.js";
import { CodeBlock, Section } from "../ui.js";

interface KeyedItem {
  readonly id: number;
  readonly label: string;
}

export function ControlFlowSection() {
  return Section({
    id: "control-flow",
    number: "04",
    eyebrow: "Dynamic structure",
    title: "Conditional and keyed regions.",
    intro:
      "Show owns one branch. For moves keyed node ranges and disposes removed records.",
    tone: "grid",
    children: Div({
      class: "split-grid split-grid--demo",
      children: [
        KeyedListDemo(),
        CodeBlock({ label: "keyed-list.ts", code: snippets.controlFlow }),
      ],
    }),
  });
}

function KeyedListDemo() {
  let nextId = 5;
  const items = signal<KeyedItem[]>([
    { id: 1, label: "Signals" },
    { id: 2, label: "Owners" },
    { id: 3, label: "DOM ranges" },
    { id: 4, label: "Cleanup" },
  ]);
  return Div({
    class: "list-lab live-card",
    children: [
      Div({
        class: "live-card__head",
        children: [
          Text({ class: "live-label", children: "Keyed identity lab" }),
          element("small", { children: () => `${items().length} records` }),
        ],
      }),
      element("ol", {
        children: For(
          items,
          (item, index) =>
            element("li", {
              "data-key": () => item().id,
              children: [
                Span({ children: () => String(index() + 1).padStart(2, "0") }),
                element("strong", { children: () => item().label }),
                element("code", { children: () => `key:${item().id}` }),
              ],
            }),
          { key: (item) => item.id },
        ),
      }),
      Div({
        class: "lab-actions",
        children: [
          Btn({
            onClick: () => items.set([...items.peek()].reverse()),
            children: "Reverse",
          }),
          Btn({
            onClick: () => {
              const list = items.peek();
              const first = list[0];
              if (first) items.set([...list.slice(1), first]);
            },
            children: "Rotate",
          }),
          Btn({
            onClick: () =>
              items.update((list) => [
                ...list,
                { id: nextId++, label: "New record" },
              ]),
            children: "Add",
          }),
        ],
      }),
    ],
  });
}
