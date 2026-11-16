export interface GuideSection {
  readonly id: string;
  readonly number: string;
  readonly label: string;
  readonly hint: string;
}

export type ApiRow = readonly [term: string, description: string];
type ApiGroup = readonly [title: string, rows: readonly ApiRow[]];

export const repository = "https://github.com/lkuich/flub.js";

export const sections: readonly GuideSection[] = [
  { id: "start", number: "01", label: "Start here", hint: "Install" },
  { id: "reactivity", number: "02", label: "Reactivity", hint: "State" },
  { id: "dom", number: "03", label: "Real DOM", hint: "Bindings" },
  {
    id: "components",
    number: "04",
    label: "Elements + components",
    hint: "Toolbox",
  },
  {
    id: "control-flow",
    number: "05",
    label: "Control flow",
    hint: "Show + For",
  },
  { id: "async", number: "06", label: "Async + errors", hint: "Resources" },
  {
    id: "context",
    number: "07",
    label: "Context + portals",
    hint: "Ownership",
  },
  { id: "lifecycle", number: "08", label: "Lifecycle", hint: "Cleanup" },
  { id: "agents", number: "09", label: "For agents", hint: "Context" },
  { id: "api", number: "10", label: "API index", hint: "Reference" },
];

export const apiGroups: readonly ApiGroup[] = [
  [
    "Reactivity",
    [
      ["signal(value)", "Callable state with set, update, and peek."],
      ["computed(fn)", "Lazy cached derived value."],
      ["effect(fn)", "Immediate owned reaction; reruns in a microtask."],
      ["batch(fn)", "Group signal writes into one flush."],
      ["untrack(fn)", "Read without subscribing."],
    ],
  ],
  [
    "Rendering",
    [
      [
        "mount(target, component)",
        "Replace a target with one owned root range.",
      ],
      ["element(tag, props)", "Create a native HTML or SVG element."],
      [
        "enhance(root, setup)",
        "Attach owned behavior without replacing existing DOM.",
      ],
      ["component(fn, props)", "Create an explicit nested lifecycle scope."],
      ["Show(when, yes, no)", "Own exactly one conditional branch."],
      ["For(items, render, options)", "Reconcile keyed DOM ranges."],
      [
        "Portal({ target, children })",
        "Render elsewhere without changing ownership.",
      ],
    ],
  ],
  [
    "Static build",
    [
      [
        "renderToString(component, props?)",
        "Render deterministic initial HTML with @flub/static.",
      ],
      [
        "flubStatic({ pages })",
        "Render selected Vite HTML entry points at build time.",
      ],
    ],
  ],
  [
    "Application",
    [
      [
        "resource(source, fetcher)",
        "Abortable async state with race protection.",
      ],
      ["ErrorBoundary(props)", "Contain and reset failed subtrees."],
      ["createContext(default?)", "Create an owner-inherited value channel."],
      ["provide(context, value, fn)", "Add a context value and owner scope."],
      ["useContext(context)", "Read the nearest provider."],
      ["onMount(fn) / onCleanup(fn)", "Connect work to an owner lifecycle."],
    ],
  ],
  [
    "Elements",
    [
      [
        "Div(props), Main(props), …",
        "Typed factories for every modern HTML tag.",
      ],
      ["H({ h, …props })", "Choose a native heading level at runtime."],
      ["Svg(tag, props)", "Create any namespace-correct SVG element."],
      [
        "createElementFactory(tag)",
        "Create a reusable, tag-specific native factory.",
      ],
    ],
  ],
  [
    "Layout components",
    [
      ["Box / Flex / Row / Column", "Small composable layout primitives."],
      ["Grid / Cluster", "Grid tracks or a wrapping inline group."],
      ["Container / Center", "Constrain content or center its children."],
      ["Spacer / AspectRatio", "Fill flex space or preserve media geometry."],
    ],
  ],
  [
    "Interface components",
    [
      [
        "Heading / Text / CodeBlock",
        "Semantic typography without theme styles.",
      ],
      [
        "Field / *Input / SelectInput",
        "Labeled controls with hint and error wiring.",
      ],
      ["Checkbox / Radio / Switch", "Accessible labeled choice controls."],
      ["List / OrderedList", "Keyed collections with semantic list items."],
      [
        "Disclosure / ModalDialog",
        "Native interactive elements with reactive ownership.",
      ],
      ["Alert / Status", "Live-region semantics with no visual policy."],
    ],
  ],
];
