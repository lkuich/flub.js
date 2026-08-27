import {
  Div,
  For,
  Input,
  Portal,
  Show,
  Span,
  Text,
  computed,
  element,
  signal,
} from "../../src/index.js";
import type { Accessor } from "../../src/index.js";
import { sections } from "./content.js";
import { onOverlayMount } from "./ui.js";

interface SearchPaletteProps {
  readonly open: Accessor<boolean>;
  readonly close: () => void;
}

export function SearchPalette({ open, close }: SearchPaletteProps) {
  return Show(open, () => {
    const query = signal("");
    const matches = computed(() => {
      const needle = query().trim().toLowerCase();
      return needle
        ? sections.filter((section) =>
            `${section.label} ${section.hint}`.toLowerCase().includes(needle),
          )
        : sections;
    });
    let searchInput: HTMLInputElement | undefined;
    onOverlayMount({ close, initialFocus: () => searchInput });

    return Portal({
      target: document.body,
      children: () =>
        Div({
          class: "search-scrim",
          onClick: (event) => event.target === event.currentTarget && close(),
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
                    ref: (input) => {
                      searchInput = input;
                    },
                    type: "search",
                    placeholder: "Find a concept…",
                    onInput: (event) => query.set(event.currentTarget.value),
                  }),
                  element("kbd", { children: "ESC" }),
                ],
              }),
              Div({
                class: "search-results",
                children: For(
                  matches,
                  (section) => {
                    const item = section();
                    return element("a", {
                      href: `#${item.id}`,
                      onClick: close,
                      children: [
                        Span({ children: item.number }),
                        Div({
                          children: [
                            element("strong", { children: item.label }),
                            element("small", { children: item.hint }),
                          ],
                        }),
                        Span({ children: "↘" }),
                      ],
                    });
                  },
                  {
                    key: (section) => section.id,
                    fallback: () =>
                      Text({
                        class: "empty-search",
                        children: "No field note found.",
                      }),
                  },
                ),
              }),
              Text({
                class: "search-help",
                children: "Type to filter · Enter a result · Esc to close",
              }),
            ],
          }),
        }),
    });
  });
}
