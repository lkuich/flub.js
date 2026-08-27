import { Code, Div, Grid, Heading, Text } from "../../../src/index.js";
import { ComponentWorkbench } from "../components-demo.js";
import {
  ComponentReference,
  ElementReference,
} from "../components-reference.js";
import { snippets } from "../snippets.js";
import { Callout, CodeBlock, Section } from "../ui.js";

const entryPoints = [
  ["flub.js/elements", "Typed native factories"],
  ["flub.js/components", "Unstyled composition"],
  ["flub.js", "Everything from one entry"],
] as const;

export function ComponentsSection() {
  return Section({
    id: "components",
    number: "04",
    eyebrow: "Elements + components",
    title: "A native toolbox, not a theme.",
    intro:
      "Element factories expose the platform with exact types. Components add small layout, accessibility, and ownership policies without prescribing appearance.",
    tone: "grid",
    children: Div({
      class: "components-chapter",
      children: [
        ImportMap(),
        Callout(
          "One prop model",
          "Native ElementProps pass through everywhere. Component reference tables list only the extra props flub adds.",
        ),
        ElementReference(),
        Grid({
          class: "component-code-grid",
          children: [
            CodeBlock({ label: "elements.ts", code: snippets.elements }),
            CodeBlock({
              label: "layout.ts",
              code: snippets.componentLayout,
            }),
          ],
        }),
        ComponentWorkbench(),
        Grid({
          class: "component-code-grid",
          children: [
            CodeBlock({ label: "form.ts", code: snippets.componentForm }),
            CodeBlock({
              label: "dialog.ts",
              code: snippets.componentDialog,
            }),
          ],
        }),
        ComponentReference(),
      ],
    }),
  });
}

function ImportMap() {
  return Div({
    class: "component-imports",
    children: [
      Div({
        children: [
          Text({ class: "overline", children: "Choose an entry point" }),
          Heading({ level: 3, children: "Import only the layer you need." }),
        ],
      }),
      Grid({
        class: "component-import-grid",
        children: entryPoints.map(([path, purpose], index) =>
          Div({
            class: "component-import",
            children: [
              Text({ children: String(index + 1).padStart(2, "0") }),
              Code({ children: path }),
              Text({ children: purpose }),
            ],
          }),
        ),
      }),
    ],
  });
}
