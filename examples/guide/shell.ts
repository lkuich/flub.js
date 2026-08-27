import { Btn, Div, For, Span, Text, element } from "flub.js";
import type { Child, Signal } from "flub.js";
import { repository, sections } from "./content.js";
import { useTheme } from "./theme.js";
import { LogoMark, onOverlayMount } from "./ui.js";

interface RailProps {
  readonly currentSection: Signal<string>;
  readonly close: () => void;
}

export interface SearchTriggerProps {
  readonly openSearch: () => void;
}

interface HeaderProps extends SearchTriggerProps {
  readonly openMenu: () => void;
}

interface MobileRailProps extends RailProps {
  readonly hidden?: boolean;
}

export function Header({ openSearch, openMenu }: HeaderProps) {
  const { theme, toggle } = useTheme();
  return element("header", {
    class: "topbar",
    children: [
      element("a", {
        class: "wordmark",
        href: "#top",
        "aria-label": "flub.js home",
        children: [
          LogoMark(),
          Span({ children: "flub.js" }),
          Span({ class: "version", children: "v2 α" }),
        ],
      }),
      Div({
        class: "topbar__actions",
        children: [
          Btn({
            class: "search-trigger",
            "data-guide-search": true,
            onClick: openSearch,
            "aria-label": "Search documentation",
            children: [
              Span({ children: "Search the field guide" }),
              element("kbd", { children: "⌘ K" }),
            ],
          }),
          Btn({
            class: "icon-button",
            "data-guide-theme": true,
            onClick: toggle,
            title: "Toggle color theme",
            "aria-label": () =>
              `Switch to ${theme() === "paper" ? "night" : "paper"} theme`,
            children: () => (theme() === "paper" ? "◐" : "◑"),
          }),
          Btn({
            class: "icon-button menu-button",
            "data-guide-menu": true,
            onClick: openMenu,
            "aria-label": "Open navigation",
            children: "☰",
          }),
        ],
      }),
    ],
  });
}

export function Rail({ currentSection, close }: RailProps) {
  return element("aside", {
    class: "rail",
    children: RailContents({ currentSection, close }),
  });
}

export function MobileRail({
  currentSection,
  close,
  hidden = false,
}: MobileRailProps) {
  let closeButton: HTMLButtonElement | undefined;
  onOverlayMount({ close, initialFocus: () => closeButton });

  return Div({
    class: "mobile-scrim",
    "data-guide-mobile-nav": true,
    hidden,
    onClick: (event) => event.target === event.currentTarget && close(),
    children: element("aside", {
      class: "mobile-rail",
      children: [
        Div({
          class: "mobile-rail__head",
          children: [
            Text({ as: "h2", children: "Field guide" }),
            Btn({
              ref: (button) => {
                closeButton = button;
              },
              class: "icon-button",
              "data-guide-mobile-close": true,
              onClick: close,
              children: "×",
            }),
          ],
        }),
        RailContents({ currentSection, close }),
      ],
    }),
  });
}

function RailContents({ currentSection, close }: RailProps): Child {
  return [
    Text({ class: "rail__eyebrow", children: "Contents / 2026 edition" }),
    element("nav", {
      "aria-label": "Guide sections",
      children: For(
        () => sections,
        (section) => {
          const item = section();
          return element("a", {
            class: () =>
              `rail-link${currentSection() === item.id ? " is-active" : ""}`,
            href: `#${item.id}`,
            "data-guide-rail-link": item.id,
            onClick: close,
            children: [
              Span({ class: "rail-link__number", children: item.number }),
              Span({
                class: "rail-link__copy",
                children: [
                  Span({ children: item.label }),
                  element("small", { children: item.hint }),
                ],
              }),
            ],
          });
        },
        { key: (section) => section.id },
      ),
    }),
    Div({
      class: "rail-note",
      children: [
        Span({ class: "status-dot" }),
        Text({ children: "Alpha API. Expect changes." }),
      ],
    }),
    element("a", {
      class: "rail-github",
      href: repository,
      target: "_blank",
      rel: "noreferrer",
      children: "GitHub ↗",
    }),
  ];
}

export function Hero({ openSearch }: SearchTriggerProps) {
  return element("section", {
    id: "top",
    class: "hero",
    children: [
      Div({
        class: "hero__stamp",
        children: [
          Span({ children: "FIELD" }),
          Span({ children: "GUIDE" }),
          element("small", { children: "№ 002" }),
        ],
      }),
      Div({
        class: "hero__copy",
        children: [
          Text({
            class: "overline",
            children: "A tiny reactive DOM framework",
          }),
          Text({
            as: "h1",
            children: [
              "Reactive UI.",
              element("br"),
              element("em", { children: "Native DOM." }),
            ],
          }),
          Text({
            class: "hero__lede",
            children:
              "Components create native nodes once. Signals update only their dependents. No virtual DOM, compiler, or browser-runtime dependencies.",
          }),
          Div({
            class: "hero__actions",
            children: [
              element("a", {
                class: "button button--acid",
                href: "#start",
                children: "Get started ↓",
              }),
              Btn({
                class: "button button--quiet",
                "data-guide-search": true,
                onClick: openSearch,
                children: "Browse API",
              }),
            ],
          }),
        ],
      }),
      Div({
        class: "hero__facts",
        children: [
          Fact("00", "runtime dependencies"),
          Fact("03", "browser engines tested"),
          Fact("01", "real DOM tree"),
        ],
      }),
      Div({ class: "hero__rule", "aria-hidden": "true" }),
    ],
  });
}

function Fact(value: string, label: string) {
  return Div({
    class: "fact",
    children: [
      element("strong", { children: value }),
      Span({ children: label }),
    ],
  });
}

export function Footer() {
  return element("footer", {
    class: "footer",
    children: [
      Div({
        children: [LogoMark(), element("strong", { children: "flub.js" })],
      }),
      Text({ children: "Built with flub.js." }),
      element("a", { href: "#top", children: "Back to top ↑" }),
    ],
  });
}
