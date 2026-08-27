import { Btn, Div, Portal, Show, Span, Text, element, signal } from "flub.js";
import { snippets } from "../snippets.js";
import { useTheme } from "../theme.js";
import { CodeBlock, Section, onOverlayMount, type CloseProps } from "../ui.js";

export function ContextSection() {
  const portalOpen = signal(false);
  const { theme } = useTheme();
  return Section({
    id: "context",
    number: "07",
    eyebrow: "Composition",
    title: "Context follows ownership.",
    intro:
      "Providers inherit through the owner tree. Portals change DOM placement without changing context, cleanup, or error handling.",
    children: [
      Div({
        class: "context-banner",
        children: [
          Div({
            children: [
              Text({ class: "live-label", children: "Current context value" }),
              Text({
                as: "h3",
                "data-guide-theme-heading": true,
                children: () => `Theme: ${theme()}`,
              }),
            ],
          }),
          Btn({
            class: "button button--ink",
            "data-guide-portal-open": true,
            onClick: () => portalOpen.set(true),
            children: "Open a portal ↗",
          }),
        ],
      }),
      Div({
        class: "split-grid",
        children: [
          CodeBlock({ label: "context.ts", code: snippets.context }),
          CodeBlock({ label: "portal.ts", code: snippets.portal }),
        ],
      }),
      Show(portalOpen, () =>
        PortalCard({ close: () => portalOpen.set(false) }),
      ),
    ],
  });
}

function PortalCard({ close }: CloseProps) {
  const { theme } = useTheme();
  let closeButton: HTMLButtonElement | undefined;
  onOverlayMount({ close, initialFocus: () => closeButton });

  return Portal({
    target: document.body,
    children: () =>
      Div({
        class: "portal-scrim",
        onClick: (event) => event.target === event.currentTarget && close(),
        children: element("article", {
          class: "portal-card",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": "portal-title",
          children: [
            Span({
              class: "portal-card__flag",
              children: "PHYSICALLY: <body>",
            }),
            Text({
              as: "h2",
              id: "portal-title",
              children: "Rendered elsewhere. Owned here.",
            }),
            Text({
              children:
                "This dialog is under document.body and still reads Theme from its logical owner.",
            }),
            element("code", {
              children: () => `useContext(Theme) → “${theme()}”`,
            }),
            Btn({
              ref: (button) => {
                closeButton = button;
              },
              class: "button button--acid",
              onClick: close,
              children: "Close portal",
            }),
          ],
        }),
      }),
  });
}
