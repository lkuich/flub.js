import { Div, Input, Span, Text, element } from "flub.js";

import { sections } from "./content.js";

export function StaticSearchPalette() {
  return Div({
    class: "search-scrim",
    "data-guide-search-panel": true,
    hidden: true,
    children: element("section", {
      class: "search-panel",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "Search the guide",
      children: [
        Div({
          class: "search-box",
          children: [
            Span({ children: "⌕" }),
            Input({
              "data-guide-search-input": true,
              type: "search",
              placeholder: "Find a concept…",
            }),
            element("kbd", { children: "ESC" }),
          ],
        }),
        Div({
          class: "search-results",
          children: sections.map((section) =>
            element("a", {
              href: `#${section.id}`,
              "data-guide-search-result":
                `${section.label} ${section.hint}`.toLowerCase(),
              children: [
                Span({ children: section.number }),
                Div({
                  children: [
                    element("strong", { children: section.label }),
                    element("small", { children: section.hint }),
                  ],
                }),
                Span({ children: "↘" }),
              ],
            }),
          ),
        }),
        Text({
          class: "empty-search",
          "data-guide-search-empty": true,
          hidden: true,
          children: "No field note found.",
        }),
        Text({
          class: "search-help",
          children: "Type to filter · Enter a result · Esc to close",
        }),
      ],
    }),
  });
}
