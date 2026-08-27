import { Div, Text, element } from "../../../src/index.js";
import { apiGroups, repository, type ApiRow } from "../content.js";
import { Section } from "../ui.js";

export function ApiSection() {
  return Section({
    id: "api",
    number: "08",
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
              Text({ as: "h2", children: "Run the source examples." }),
            ],
          }),
          Div({
            children: [
              element("a", {
                class: "button button--acid",
                href: repository,
                target: "_blank",
                rel: "noreferrer",
                children: "View source ↗",
              }),
              element("a", {
                class: "button button--quiet",
                href: "/examples/todo/",
                children: "Open todo example",
              }),
              element("a", {
                class: "button button--quiet",
                href: "/examples/pixel-party/",
                children: "Open Pixel Party",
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
      Text({ as: "h3", children: title }),
      element("dl", {
        children: rows.map(([term, description]) => [
          element("dt", { children: element("code", { children: term }) }),
          element("dd", { children: description }),
        ]),
      }),
    ],
  });
}
