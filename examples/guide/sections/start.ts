import { Btn, Div, Text, element, signal } from "flub.js";
import { snippets } from "../snippets.js";
import { Callout, CodeBlock, Section, createCopyState } from "../ui.js";

export function StartSection() {
  return Section({
    id: "start",
    number: "01",
    eyebrow: "First contact",
    title: "Components return DOM nodes.",
    intro:
      "Call a component once. Use an accessor for values that should update.",
    children: Div({
      class: "split-grid",
      children: [
        Div({
          class: "prose-stack",
          children: [
            InstallStrip(),
            Text({
              children:
                "The counter creates its DOM once. Each click updates one text node.",
            }),
            Callout(
              "Rule of thumb",
              "Call components directly. Use functions for reactive values.",
            ),
            CounterDemo(),
          ],
        }),
        CodeBlock({ label: "counter.ts", code: snippets.counter }),
      ],
    }),
  });
}

export function InstallStrip() {
  const command = "npm install flub.js@next";
  const { copied, copy } = createCopyState(command);
  return Div({
    class: "install-strip",
    children: [
      element("code", { children: command }),
      Btn({
        "data-guide-copy": true,
        onClick: copy,
        children: () => (copied() ? "Copied" : "Copy"),
      }),
    ],
  });
}

export function CounterDemo() {
  const count = signal(0);
  return Div({
    class: "counter-demo live-card",
    children: [
      Div({
        children: [
          Text({ class: "live-label", children: "Live signal" }),
          element("output", { children: count }),
        ],
      }),
      Div({
        class: "counter-controls",
        children: [
          Btn({
            onClick: () => count.update((value) => value - 1),
            "aria-label": "Decrease count",
            children: "−",
          }),
          Btn({ onClick: () => count.set(0), children: "reset" }),
          Btn({
            onClick: () => count.update((value) => value + 1),
            "aria-label": "Increase count",
            children: "+",
          }),
        ],
      }),
    ],
  });
}
