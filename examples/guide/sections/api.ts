import {
  Code,
  DescriptionList,
  Div,
  Heading,
  Link,
  Text,
} from "../../../src/index.js";
import { apiGroups, repository, type ApiRow } from "../content.js";
import { Section } from "../ui.js";

export function ApiSection() {
  return Section({
    id: "api",
    number: "09",
    eyebrow: "Public surface",
    title: "API reference.",
    intro: "Core primitives for state, rendering, async work, and lifecycle.",
    children: [
      Div({
        class: "api-groups",
        children: apiGroups.map(([title, rows]) => ApiGroup(title, rows)),
      }),
      Div({
        class: "next-card",
        children: [
          Div({
            children: [
              Text({ class: "overline", children: "Examples" }),
              Heading({ level: 2, children: "Run the source examples." }),
            ],
          }),
          Div({
            children: [
              Link({
                class: "button button--acid",
                href: repository,
                target: "_blank",
                rel: "noreferrer",
                children: "View source ↗",
              }),
              Link({
                class: "button button--quiet",
                href: "/examples/todo/",
                children: "Open todo example",
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

function ApiGroup(title: string, rows: readonly ApiRow[]) {
  return Div({
    class: "api-group",
    children: [
      Heading({ level: 3, children: title }),
      DescriptionList({
        items: () => rows,
        term: (row) => Code({ children: () => row()[0] }),
        details: (row) => () => row()[1],
      }),
    ],
  });
}
