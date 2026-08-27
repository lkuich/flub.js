import {
  Code,
  DescriptionList,
  Div,
  For,
  Heading,
  SearchInput,
  Span,
  Text,
  computed,
  signal,
} from "flub.js";
import {
  componentFamilies,
  elementGroups,
  type ElementGroup,
} from "./components-content.js";

export function ElementReference() {
  const query = signal("");
  const filteredGroups = computed(() => {
    const needle = query().trim().toLowerCase();
    if (!needle) return elementGroups;
    return elementGroups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) =>
          item.toLowerCase().includes(needle),
        ),
      }))
      .filter((group) => group.items.length > 0);
  });
  const resultCount = computed(() =>
    filteredGroups().reduce((total, group) => total + group.items.length, 0),
  );

  return Div({
    class: "element-reference specimen-board",
    children: [
      Div({
        class: "specimen-board__head",
        children: [
          Div({
            children: [
              Text({ class: "live-label", children: "HTML factory index" }),
              Heading({ level: 3, children: "Every modern element." }),
            ],
          }),
          Text({
            class: "reference-count",
            "data-guide-element-count": true,
            children: () => `${resultCount()} / 112`,
          }),
        ],
      }),
      SearchInput({
        fieldProps: { class: "element-filter" },
        label: "Filter factories",
        placeholder: "Try table, input, article…",
        "data-guide-element-filter": true,
        onInput: (event) => query.set(event.currentTarget.value),
      }),
      Div({
        class: "element-groups",
        children: For(filteredGroups, (group) => ElementGroupCard(group), {
          key: (group) => group.label,
          fallback: () =>
            Text({
              class: "reference-empty",
              children: "No element factory matches that filter.",
            }),
        }),
      }),
      Text({
        class: "reference-note",
        children:
          "All factories accept native ElementProps. H() selects a heading level at runtime; Svg() covers the SVG namespace.",
      }),
    ],
  });
}

function ElementGroupCard(group: () => ElementGroup) {
  return Div({
    class: "element-group",
    children: [
      Div({
        class: "element-group__title",
        children: [
          Heading({ level: 4, children: () => group().label }),
          Span({
            children: () => String(group().items.length).padStart(2, "0"),
          }),
        ],
      }),
      Div({
        class: "element-tags",
        children: For(
          () => group().items,
          (item) => Code({ children: () => item() }),
          { key: (item) => item },
        ),
      }),
    ],
  });
}

export function ComponentReference() {
  return Div({
    class: "component-reference",
    children: [
      Div({
        class: "component-reference__intro",
        children: [
          Text({ class: "overline", children: "Component-only props" }),
          Heading({
            level: 3,
            children: "Small policies, native escape hatches.",
          }),
          Text({
            children:
              "These are the props flub adds. Every component also forwards the native props of its returned element.",
          }),
        ],
      }),
      DescriptionList({
        class: "component-family-list",
        items: () => componentFamilies,
        key: (family) => family.label,
        term: (family, index) => [
          Span({ children: () => String(index() + 1).padStart(2, "0") }),
          Heading({ level: 4, children: () => family().label }),
        ],
        details: (family) => [
          Code({ children: () => family().exports }),
          Text({ children: () => family().purpose }),
          Text({
            class: "component-props",
            children: () => `adds: ${family().props}`,
          }),
        ],
      }),
    ],
  });
}
