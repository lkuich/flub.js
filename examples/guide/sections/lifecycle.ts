import { Div, Span, element } from "../../../src/index.js";
import type { Child } from "../../../src/index.js";
import { snippets } from "../snippets.js";
import { Callout, CodeBlock, Section } from "../ui.js";

export function LifecycleSection() {
  return Section({
    id: "lifecycle",
    number: "07",
    eyebrow: "Ownership",
    title: "Disposal cleans owned work.",
    intro:
      "Effects, resources, listeners, branches, list records, and portals are disposed with their owner.",
    tone: "ink",
    children: Div({
      class: "lifecycle-grid",
      children: [
        Div({
          class: "owner-tree",
          children: OwnerNode("mount()", "root owner", [
            OwnerNode("provide()", "context owner", [
              OwnerNode("Show()", "branch owner", [
                OwnerNode("resource()", "effect + abort", []),
              ]),
              OwnerNode("Portal()", "physical DOM elsewhere", []),
            ]),
          ]),
        }),
        Div({
          class: "prose-stack",
          children: [
            CodeBlock({
              label: "clock.ts",
              code: snippets.lifecycle,
              dark: true,
            }),
            Callout(
              "Cleanup guarantee",
              "All registered cleanups run in reverse order. Multiple failures are preserved in an AggregateError.",
            ),
          ],
        }),
      ],
    }),
  });
}

function OwnerNode(name: string, note: string, children: readonly Child[]) {
  return Div({
    class: "owner-node",
    children: [
      Div({
        children: [
          element("code", { children: name }),
          Span({ children: note }),
        ],
      }),
      children.length ? Div({ class: "owner-children", children }) : null,
    ],
  });
}
