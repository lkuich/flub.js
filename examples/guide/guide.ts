import {
  Btn,
  Div,
  ErrorBoundary,
  For,
  Input,
  Portal,
  Show,
  Span,
  Text,
  computed,
  createContext,
  effect,
  element,
  mount,
  onCleanup,
  onMount,
  provide,
  resource,
  signal,
  useContext,
} from "../../src/index.js";
import type { Accessor, Child, Signal } from "../../src/index.js";
import { apiGroups, sections } from "./content.js";
import type { ApiRow } from "./content.js";
import { snippets } from "./snippets.js";
import { highlightCode } from "./syntax.js";

const repository = "https://github.com/lkuich/flub.js";

type Theme = "night" | "paper";

interface ThemeService {
  readonly theme: Signal<Theme>;
  readonly toggle: () => void;
}

interface RailProps {
  readonly currentSection: Signal<string>;
  readonly close: () => void;
}

interface SearchTriggerProps {
  readonly openSearch: () => void;
}

interface HeaderProps extends SearchTriggerProps {
  readonly openMenu: () => void;
}

interface CloseProps {
  readonly close: () => void;
}

interface SearchPaletteProps extends CloseProps {
  readonly open: Accessor<boolean>;
}

interface OverlayLifecycleOptions extends CloseProps {
  readonly initialFocus: () => HTMLElement | undefined;
  readonly lockScroll?: boolean;
}

interface KeyedItem {
  readonly id: number;
  readonly label: string;
}

interface ResourceResult {
  readonly term: string;
  readonly request: number;
  readonly latency: number;
}

const ThemeContext = createContext<ThemeService>();

function useTheme(): ThemeService {
  const service = useContext(ThemeContext);
  if (!service) throw new Error("ThemeContext requires a provider.");
  return service;
}

// The drawer and dialogs share the same browser lifecycle: focus on entry,
// Escape to close, optional scroll locking, and focus restoration on cleanup.
function onOverlayMount({
  close,
  initialFocus,
  lockScroll = true,
}: OverlayLifecycleOptions): void {
  onMount(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };

    if (lockScroll) document.body.style.overflow = "hidden";
    initialFocus()?.focus();
    window.addEventListener("keydown", onKeyDown);

    return () => {
      if (lockScroll) document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus();
      }
    };
  });
}

function createCopyState(text: string) {
  const copied = signal(false);
  let resetTimer: number | undefined;
  onCleanup(() => window.clearTimeout(resetTimer));

  const copy = async (): Promise<void> => {
    await navigator.clipboard?.writeText(text);
    copied.set(true);
    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => copied.set(false), 1_400);
  };

  return { copied, copy };
}

function GuideRoot() {
  let storedTheme: string | null;
  try {
    storedTheme = localStorage.getItem("flub-guide-theme");
  } catch {
    storedTheme = null;
  }
  const theme = signal<Theme>(storedTheme === "night" ? "night" : "paper");
  const themeService: ThemeService = {
    theme,
    toggle: () => theme.set(theme() === "paper" ? "night" : "paper"),
  };

  effect(() => {
    const nextTheme = theme();
    document.documentElement.dataset.theme = nextTheme;
    try {
      localStorage.setItem("flub-guide-theme", nextTheme);
    } catch {
      // Theme persistence is optional in restricted browsing contexts.
    }
  });

  return provide(ThemeContext, themeService, () =>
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
    element("main", {
      class: "guide",
      children: [
        Hero({ openSearch: () => searchOpen.set(true) }),
        StartSection(),
        ReactivitySection(),
        DomSection(),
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

function Header({ openSearch, openMenu }: HeaderProps) {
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
            onClick: openSearch,
            "aria-label": "Search documentation",
            children: [
              Span({ children: "Search the field guide" }),
              element("kbd", { children: "⌘ K" }),
            ],
          }),
          Btn({
            class: "icon-button",
            onClick: toggle,
            title: "Toggle color theme",
            "aria-label": () =>
              `Switch to ${theme() === "paper" ? "night" : "paper"} theme`,
            children: () => (theme() === "paper" ? "◐" : "◑"),
          }),
          Btn({
            class: "icon-button menu-button",
            onClick: openMenu,
            "aria-label": "Open navigation",
            children: "☰",
          }),
        ],
      }),
    ],
  });
}

function LogoMark() {
  return Span({
    class: "logo-mark",
    "aria-hidden": "true",
    children: [Span({ children: "f" }), Span({ children: "/" })],
  });
}

function Rail({ currentSection, close }: RailProps) {
  return element("aside", {
    class: "rail",
    children: RailContents({ currentSection, close }),
  });
}

function MobileRail({ currentSection, close }: RailProps) {
  let closeButton: HTMLButtonElement | undefined;
  onOverlayMount({
    close,
    initialFocus: () => closeButton,
  });

  return Div({
    class: "mobile-scrim",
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
        Text({
          children: "Alpha API. Expect changes.",
        }),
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

function Hero({ openSearch }: SearchTriggerProps) {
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
              "Components create native nodes once. Signals update only their dependents. No virtual DOM, compiler, or runtime dependencies.",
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

interface SectionProps {
  readonly id: string;
  readonly number: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly intro: string;
  readonly children: Child;
  readonly tone?: "acid" | "grid" | "ink" | "plain";
}

function Section({
  id,
  number,
  eyebrow,
  title,
  intro,
  children,
  tone = "plain",
}: SectionProps) {
  return element("section", {
    id,
    class: `doc-section doc-section--${tone}`,
    children: [
      Div({
        class: "section-heading",
        children: [
          Div({
            class: "section-index",
            children: [
              Span({ children: number }),
              element("i", { "aria-hidden": "true" }),
            ],
          }),
          Div({
            children: [
              Text({ class: "overline", children: eyebrow }),
              Text({ as: "h2", children: title }),
              Text({ class: "section-intro", children: intro }),
            ],
          }),
        ],
      }),
      children,
    ],
  });
}

function StartSection() {
  return Section({
    id: "start",
    number: "01",
    eyebrow: "First contact",
    title: "Components return DOM nodes.",
    intro:
      "Call a component once. Use an accessor for values that should update.",
    children: Div({
      class: "split-grid",
      children: [
        Div({
          class: "prose-stack",
          children: [
            InstallStrip(),
            Text({
              children:
                "The counter creates its DOM once. Each click updates one text node.",
            }),
            Callout(
              "Rule of thumb",
              "Call components directly. Use functions for reactive values.",
            ),
            CounterDemo(),
          ],
        }),
        CodeBlock({ label: "counter.ts", code: snippets.counter }),
      ],
    }),
  });
}

function InstallStrip() {
  const command = "npm install flub.js@next";
  const { copied, copy } = createCopyState(command);
  return Div({
    class: "install-strip",
    children: [
      element("code", { children: command }),
      Btn({
        onClick: copy,
        children: () => (copied() ? "Copied" : "Copy"),
      }),
    ],
  });
}

function CounterDemo() {
  const count = signal(0);
  return Div({
    class: "counter-demo live-card",
    children: [
      Div({
        children: [
          Text({ class: "live-label", children: "Live signal" }),
          element("output", { children: count }),
        ],
      }),
      Div({
        class: "counter-controls",
        children: [
          Btn({
            onClick: () => count.update((value) => value - 1),
            "aria-label": "Decrease count",
            children: "−",
          }),
          Btn({ onClick: () => count.set(0), children: "reset" }),
          Btn({
            onClick: () => count.update((value) => value + 1),
            "aria-label": "Increase count",
            children: "+",
          }),
        ],
      }),
    ],
  });
}

function ReactivitySection() {
  return Section({
    id: "reactivity",
    number: "02",
    eyebrow: "Fine-grained state",
    title: "Signals track dependencies.",
    intro:
      "Reads subscribe. Writes notify. Effects batch into a microtask; computed values stay lazy.",
    tone: "ink",
    children: Div({
      class: "reactivity-layout",
      children: [
        Div({
          class: "concept-grid",
          children: [
            ConceptCard("signal", "Callable state with set, update, and peek."),
            ConceptCard("computed", "Lazy, cached derived state."),
            ConceptCard("effect", "Owned work with cleanup before reruns."),
            ConceptCard("batch", "Multiple writes, one flush."),
          ],
        }),
        Div({
          class: "wide-code",
          children: CodeBlock({
            label: "reactivity.ts",
            code: snippets.reactivity,
            dark: true,
          }),
        }),
      ],
    }),
  });
}

function ConceptCard(name: string, description: string) {
  return Div({
    class: "concept-card",
    children: [
      element("code", { children: `${name}()` }),
      Text({ children: description }),
    ],
  });
}

function DomSection() {
  return Section({
    id: "dom",
    number: "03",
    eyebrow: "Direct rendering",
    title: "Updates go directly to the DOM.",
    intro:
      "Elements are native immediately. Reactive bindings preserve node identity, focus, selection, and browser state.",
    children: Div({
      class: "diagram-layout",
      children: [
        ArchitectureDiagram(),
        Div({
          class: "prose-stack",
          children: [
            Text({
              children:
                "A signal updates its dependent text, property, class, style, or structural region.",
            }),
            element("ul", {
              class: "check-list",
              children: [
                element("li", {
                  children: "Native boolean and form-control properties",
                }),
                element("li", { children: "Namespace-correct SVG" }),
                element("li", {
                  children: "Event listeners with deterministic cleanup",
                }),
                element("li", {
                  children: "Raw innerHTML intentionally rejected",
                }),
              ],
            }),
            CodeBlock({ label: "bindings.ts", code: snippets.bindings }),
          ],
        }),
      ],
    }),
  });
}

function ArchitectureDiagram() {
  return Div({
    class: "architecture",
    children: [
      Text({ class: "architecture__caption", children: "Update path / 01" }),
      DiagramNode("count.set(2)", "source", "acid"),
      Span({ class: "diagram-arrow", children: "↓ notify" }),
      DiagramNode("() => `Count: ${count()}`", "accessor", "paper"),
      Span({ class: "diagram-arrow", children: "↓ mutate" }),
      DiagramNode('Text.data = "Count: 2"', "native node", "orange"),
      Text({
        class: "architecture__note",
        children: "One dependency, one DOM write.",
      }),
    ],
  });
}

function DiagramNode(
  value: string,
  label: string,
  tone: "acid" | "orange" | "paper",
) {
  return Div({
    class: `diagram-node diagram-node--${tone}`,
    children: [
      element("small", { children: label }),
      element("code", { children: value }),
    ],
  });
}

function ControlFlowSection() {
  return Section({
    id: "control-flow",
    number: "04",
    eyebrow: "Dynamic structure",
    title: "Conditional and keyed regions.",
    intro:
      "Show owns one branch. For moves keyed node ranges and disposes removed records.",
    tone: "grid",
    children: Div({
      class: "split-grid split-grid--demo",
      children: [
        KeyedListDemo(),
        CodeBlock({ label: "keyed-list.ts", code: snippets.controlFlow }),
      ],
    }),
  });
}

function KeyedListDemo() {
  let nextId = 5;
  const items = signal<KeyedItem[]>([
    { id: 1, label: "Signals" },
    { id: 2, label: "Owners" },
    { id: 3, label: "DOM ranges" },
    { id: 4, label: "Cleanup" },
  ]);
  return Div({
    class: "list-lab live-card",
    children: [
      Div({
        class: "live-card__head",
        children: [
          Text({ class: "live-label", children: "Keyed identity lab" }),
          element("small", { children: () => `${items().length} records` }),
        ],
      }),
      element("ol", {
        children: For(
          items,
          (item, index) =>
            element("li", {
              "data-key": () => item().id,
              children: [
                Span({ children: () => String(index() + 1).padStart(2, "0") }),
                element("strong", { children: () => item().label }),
                element("code", { children: () => `key:${item().id}` }),
              ],
            }),
          { key: (item) => item.id },
        ),
      }),
      Div({
        class: "lab-actions",
        children: [
          Btn({
            onClick: () => items.set([...items.peek()].reverse()),
            children: "Reverse",
          }),
          Btn({
            onClick: () => {
              const list = items.peek();
              const first = list[0];
              if (first) items.set([...list.slice(1), first]);
            },
            children: "Rotate",
          }),
          Btn({
            onClick: () =>
              items.update((list) => [
                ...list,
                { id: nextId++, label: "New record" },
              ]),
            children: "Add",
          }),
        ],
      }),
    ],
  });
}

function AsyncSection() {
  return Section({
    id: "async",
    number: "05",
    eyebrow: "Async + containment",
    title: "Async state and error containment.",
    intro:
      "Resources expose loading, value, and error state. Boundaries replace failed owned subtrees.",
    tone: "acid",
    children: Div({
      class: "split-grid split-grid--demo",
      children: [
        ResourceDemo(),
        Div({
          class: "prose-stack",
          children: [
            CodeBlock({ label: "resource.ts", code: snippets.resource }),
            BoundaryDemo(),
          ],
        }),
      ],
    }),
  });
}

function ResourceDemo() {
  const query = signal("signals");
  let requestNumber = 0;

  const renderPanel = () => {
    const result = resource(
      query,
      (term, { signal: abortSignal }) =>
        new Promise<ResourceResult>((resolve, reject) => {
          const request = ++requestNumber;
          const delay = 420 + term.length * 35;
          const timer = setTimeout(() => {
            if (term === "break")
              reject(new Error("The field request failed on purpose."));
            else resolve({ term, request, latency: delay });
          }, delay);
          abortSignal.addEventListener(
            "abort",
            () => {
              clearTimeout(timer);
              reject(abortSignal.reason);
            },
            { once: true },
          );
        }),
    );

    return Div({
      class: "resource-lab live-card",
      children: [
        Div({
          class: "live-card__head",
          children: [
            Text({ class: "live-label", children: "Abortable resource" }),
            Span({
              class: () =>
                `request-state${result.loading() ? " is-loading" : ""}`,
              children: () => (result.loading() ? "loading" : "settled"),
            }),
          ],
        }),
        Div({
          class: "resource-picks",
          children: ["signals", "owners", "real DOM"].map((term) =>
            Btn({
              class: () => (query() === term ? "is-selected" : ""),
              onClick: () => query.set(term),
              children: term,
            }),
          ),
        }),
        Div({
          class: "resource-screen",
          "aria-live": "polite",
          children: [
            Show(result.loading, () =>
              Div({ class: "scan-line", children: "fetching field note…" }),
            ),
            element("output", {
              children: () => {
                const value = result.value();
                return value
                  ? [
                      element("strong", { children: value.term }),
                      Span({
                        children: `request #${value.request} · ${value.latency}ms`,
                      }),
                    ]
                  : "Waiting for data";
              },
            }),
          ],
        }),
        Btn({
          class: "danger-link",
          onClick: () => query.set("break"),
          children: "Simulate a failed request ↗",
        }),
      ],
    });
  };

  return ErrorBoundary({
    children: renderPanel,
    fallback: (error, reset) =>
      Div({
        class: "boundary-fallback live-card",
        children: [
          Span({ children: "CONTAINED" }),
          Text({ as: "h3", children: errorMessage(error) }),
          Text({ children: "Only this subtree failed." }),
          Btn({
            onClick: () => {
              query.set("signals");
              reset();
            },
            children: "Reset subtree",
          }),
        ],
      }),
  });
}

function BoundaryDemo() {
  const explode = signal(false);
  return ErrorBoundary({
    children: () =>
      Div({
        class: "boundary-mini",
        children: [
          Div({
            children: () => {
              if (explode()) throw new Error("A reactive binding misbehaved.");
              return [
                element("strong", { children: "Boundary armed" }),
                Span({ children: "Failure replaces this owned subtree." }),
              ];
            },
          }),
          Btn({
            onClick: () => explode.set(true),
            children: "Trigger render error",
          }),
        ],
      }),
    fallback: (error, reset) =>
      Div({
        class: "boundary-mini boundary-mini--failed",
        children: [
          Text({ children: errorMessage(error) }),
          Btn({
            onClick: () => {
              explode.set(false);
              reset();
            },
            children: "Recover",
          }),
        ],
      }),
  });
}

function ContextSection() {
  const portalOpen = signal(false);
  const { theme } = useTheme();
  return Section({
    id: "context",
    number: "06",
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
              Text({
                class: "live-label",
                children: "Current context value",
              }),
              Text({ as: "h3", children: () => `Theme: ${theme()}` }),
            ],
          }),
          Btn({
            class: "button button--ink",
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
  onOverlayMount({
    close,
    initialFocus: () => closeButton,
  });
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

function LifecycleSection() {
  return Section({
    id: "lifecycle",
    number: "07",
    eyebrow: "Ownership",
    title: "Disposal cleans owned work.",
    intro:
      "Effects, resources, listeners, branches, list records, and portals are disposed with their owner.",
    tone: "ink",
    children: Div({
      class: "lifecycle-grid",
      children: [
        Div({
          class: "owner-tree",
          children: OwnerNode("mount()", "root owner", [
            OwnerNode("provide()", "context owner", [
              OwnerNode("Show()", "branch owner", [
                OwnerNode("resource()", "effect + abort", []),
              ]),
              OwnerNode("Portal()", "physical DOM elsewhere", []),
            ]),
          ]),
        }),
        Div({
          class: "prose-stack",
          children: [
            CodeBlock({
              label: "clock.ts",
              code: snippets.lifecycle,
              dark: true,
            }),
            Callout(
              "Cleanup guarantee",
              "All registered cleanups run in reverse order. Multiple failures are preserved in an AggregateError.",
            ),
          ],
        }),
      ],
    }),
  });
}

function OwnerNode(name: string, note: string, children: readonly Child[]) {
  return Div({
    class: "owner-node",
    children: [
      Div({
        children: [
          element("code", { children: name }),
          Span({ children: note }),
        ],
      }),
      children.length ? Div({ class: "owner-children", children }) : null,
    ],
  });
}

function ApiSection() {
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
              Text({
                as: "h2",
                children: "Run the source examples.",
              }),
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

function SearchPalette({ open, close }: SearchPaletteProps) {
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
    onOverlayMount({
      close,
      initialFocus: () => searchInput,
    });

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

interface CodeBlockProps {
  readonly label: string;
  readonly code: string;
  readonly dark?: boolean;
}

function CodeBlock({ label, code, dark = false }: CodeBlockProps) {
  const { copied, copy } = createCopyState(code);
  return Div({
    class: `code-block${dark ? " code-block--dark" : ""}`,
    children: [
      Div({
        class: "code-block__bar",
        children: [
          Span({ children: label }),
          Btn({
            onClick: copy,
            children: () => (copied() ? "copied ✓" : "copy"),
          }),
        ],
      }),
      element("pre", {
        children: element("code", { children: highlightCode(code) }),
      }),
    ],
  });
}

function Callout(label: string, text: string) {
  return element("aside", {
    class: "callout",
    children: [Span({ children: label }), Text({ children: text })],
  });
}

function Footer() {
  return element("footer", {
    class: "footer",
    children: [
      Div({
        children: [LogoMark(), element("strong", { children: "flub.js" })],
      }),
      Text({
        children: "Built with flub.js.",
      }),
      element("a", { href: "#top", children: "Back to top ↑" }),
    ],
  });
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

mount(document.body, GuideRoot);
