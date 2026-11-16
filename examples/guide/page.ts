import { Btn, Div, ErrorBoundary, Main, Text, element, signal } from "flub.js";

import { ApiSection } from "./sections/api.js";
import { AgentsSection } from "./sections/agents.js";
import { AsyncSection } from "./sections/async.js";
import { ComponentsSection } from "./sections/components.js";
import { ContextSection } from "./sections/context.js";
import { ControlFlowSection } from "./sections/control-flow.js";
import { DomSection } from "./sections/dom.js";
import { LifecycleSection } from "./sections/lifecycle.js";
import { ReactivitySection } from "./sections/reactivity.js";
import { StartSection } from "./sections/start.js";
import { Footer, Header, Hero, MobileRail, Rail } from "./shell.js";
import { StaticSearchPalette } from "./static-overlays.js";
import { provideTheme } from "./theme.js";
import { errorMessage } from "./ui.js";

const ignore = () => undefined;

export default function GuidePage() {
  return provideTheme(() =>
    ErrorBoundary({
      children: PageShell,
      fallback: (error) =>
        Div({
          class: "fatal-screen",
          children: [
            Text({ as: "h1", children: "The guide hit a snag." }),
            Text({ children: errorMessage(error) }),
            Btn({
              class: "button button--acid",
              children: "Reload the guide",
            }),
          ],
        }),
    }),
  );
}

function PageShell() {
  const currentSection = signal("start");

  return [
    element("a", {
      class: "skip-link",
      href: "#start",
      children: "Skip to the guide",
    }),
    Header({ openSearch: ignore, openMenu: ignore }),
    Rail({ currentSection, close: ignore }),
    MobileRail({ currentSection, close: ignore, hidden: true }),
    Main({
      class: "guide",
      children: [
        Hero({ openSearch: ignore }),
        StartSection(),
        ReactivitySection(),
        DomSection(),
        ComponentsSection(),
        ControlFlowSection(),
        AsyncSection(),
        ContextSection(),
        LifecycleSection(),
        AgentsSection(),
        ApiSection(),
        Footer(),
      ],
    }),
    StaticSearchPalette(),
  ];
}
