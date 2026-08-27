import {
  Btn,
  Div,
  ErrorBoundary,
  Main,
  Portal,
  Show,
  Text,
  element,
  mount,
  onMount,
  signal,
} from "../../src/index.js";
import { SearchPalette } from "./search.js";
import { ApiSection } from "./sections/api.js";
import { AsyncSection } from "./sections/async.js";
import { ContextSection } from "./sections/context.js";
import { ControlFlowSection } from "./sections/control-flow.js";
import { ComponentsSection } from "./sections/components.js";
import { DomSection } from "./sections/dom.js";
import { LifecycleSection } from "./sections/lifecycle.js";
import { ReactivitySection } from "./sections/reactivity.js";
import { StartSection } from "./sections/start.js";
import { Footer, Header, Hero, MobileRail, Rail } from "./shell.js";
import { provideTheme } from "./theme.js";
import { errorMessage } from "./ui.js";

function GuideRoot() {
  return provideTheme(() =>
    ErrorBoundary({
      children: AppShell,
      fallback: (error, reset) =>
        Div({
          class: "fatal-screen",
          children: [
            Text({ as: "h1", children: "The guide hit a snag." }),
            Text({ children: errorMessage(error) }),
            Btn({
              class: "button button--acid",
              children: "Rebuild it",
              onClick: reset,
            }),
          ],
        }),
    }),
  );
}

function AppShell() {
  const searchOpen = signal(false);
  const mobileOpen = signal(false);
  const currentSection = signal(location.hash.slice(1) || "start");

  onMount(() => {
    const syncHash = () =>
      currentSection.set(location.hash.slice(1) || "start");
    const openSearch = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchOpen.set(true);
      }
    };

    window.addEventListener("hashchange", syncHash);
    window.addEventListener("keydown", openSearch);
    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("keydown", openSearch);
    };
  });

  return [
    element("a", {
      class: "skip-link",
      href: "#start",
      children: "Skip to the guide",
    }),
    Header({
      openSearch: () => searchOpen.set(true),
      openMenu: () => mobileOpen.set(true),
    }),
    Rail({ currentSection, close: () => mobileOpen.set(false) }),
    Show(mobileOpen, () =>
      Portal({
        target: document.body,
        children: () =>
          MobileRail({
            currentSection,
            close: () => mobileOpen.set(false),
          }),
      }),
    ),
    Main({
      class: "guide",
      children: [
        Hero({ openSearch: () => searchOpen.set(true) }),
        StartSection(),
        ReactivitySection(),
        DomSection(),
        ComponentsSection(),
        ControlFlowSection(),
        AsyncSection(),
        ContextSection(),
        LifecycleSection(),
        ApiSection(),
        Footer(),
      ],
    }),
    SearchPalette({ open: searchOpen, close: () => searchOpen.set(false) }),
  ];
}

mount(document.body, GuideRoot);
