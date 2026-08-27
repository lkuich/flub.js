import {
  Breadcrumbs,
  Btn,
  Cluster,
  Disclosure,
  Div,
  Grid,
  Heading,
  ManagedForm,
  ModalDialog,
  SelectInput,
  Status,
  Switch,
  Text,
  TextInput,
  signal,
} from "flub.js";
import type { Signal } from "flub.js";

export function ComponentWorkbench() {
  const saved = signal("Nothing submitted yet.");
  const dialogOpen = signal(false);

  return Div({
    class: "component-workbench specimen-board",
    children: [
      Div({
        class: "specimen-board__head",
        children: [
          Div({
            children: [
              Text({
                class: "live-label",
                children: "Live component workbench",
              }),
              Heading({ level: 3, children: "Compose first. Style outside." }),
            ],
          }),
          Text({ class: "workbench-stamp", children: "UNSTYLED / 01" }),
        ],
      }),
      Breadcrumbs({
        class: "workbench-breadcrumbs",
        items: [
          { href: "#start", label: "Guide" },
          { href: "#dom", label: "DOM" },
          { label: "Components", current: true },
        ],
      }),
      Grid({
        class: "workbench-grid",
        children: [
          FormSpecimen(saved),
          PatternSpecimen(() => dialogOpen.set(true)),
        ],
      }),
      ModalDialog({
        class: "workbench-dialog",
        open: dialogOpen,
        onDismiss: () => dialogOpen.set(false),
        "aria-labelledby": "workbench-dialog-title",
        children: [
          Text({ class: "live-label", children: "Native dialog" }),
          Heading({
            id: "workbench-dialog-title",
            level: 3,
            children: "Controlled by a signal.",
          }),
          Text({
            children:
              "The browser provides modality and focus behavior. flub synchronizes open state and lifecycle cleanup.",
          }),
          Btn({
            class: "button button--acid",
            "data-guide-dialog-close": true,
            onClick: () => dialogOpen.set(false),
            children: "Close dialog",
          }),
        ],
      }),
    ],
  });
}

function FormSpecimen(saved: Signal<string>) {
  return Div({
    class: "workbench-panel workbench-form",
    children: [
      Div({
        class: "workbench-panel__head",
        children: [
          Heading({ level: 4, children: "Field wiring" }),
          Text({ children: "labels + hints + values" }),
        ],
      }),
      ManagedForm({
        "data-guide-workbench-form": true,
        fields: [
          TextInput({
            name: "name",
            label: "Display name",
            hint: "Shown to collaborators.",
            value: "Ada",
          }),
          SelectInput({
            name: "role",
            label: "Role",
            items: [
              { value: "engineer", label: "Engineer" },
              { value: "designer", label: "Designer" },
              { value: "writer", label: "Writer" },
            ],
          }),
          Switch({
            name: "updates",
            value: "yes",
            checked: true,
            label: "Product updates",
          }),
        ],
        children: Btn({
          class: "button button--ink",
          type: "submit",
          children: "Save profile",
        }),
        onSubmit: (_event, values) => {
          const name = String(values.name ?? "Anonymous");
          const role = String(values.role ?? "member");
          saved.set(`${name} saved as ${role}.`);
        },
      }),
      Status({
        class: "workbench-status",
        "data-guide-workbench-status": true,
        children: saved,
      }),
    ],
  });
}

function PatternSpecimen(openDialog: () => void) {
  return Div({
    class: "workbench-panel workbench-patterns",
    children: [
      Div({
        class: "workbench-panel__head",
        children: [
          Heading({ level: 4, children: "Native patterns" }),
          Text({ children: "layout + disclosure + dialog" }),
        ],
      }),
      Grid({
        class: "mini-grid",
        gap: 8,
        children: ["Grid", "Gap", "Flow"].map((label, index) =>
          Div({
            children: [
              Text({ children: String(index + 1).padStart(2, "0") }),
              Heading({ level: 5, children: label }),
            ],
          }),
        ),
      }),
      Disclosure({
        class: "workbench-disclosure",
        summary: "Why no component CSS?",
        children: Text({
          children:
            "The library owns behavior and semantics. This guide supplies the visual system you see here.",
        }),
      }),
      Cluster({
        class: "workbench-actions",
        gap: 12,
        children: [
          Btn({
            class: "button button--acid",
            "data-guide-dialog-open": true,
            onClick: openDialog,
            children: "Open dialog",
          }),
          Text({ children: "ModalDialog(open, onDismiss)" }),
        ],
      }),
    ],
  });
}
