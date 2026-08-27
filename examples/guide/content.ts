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
    id: "control-flow",
    number: "04",
    label: "Control flow",
    hint: "Show + For",
  },
  { id: "async", number: "05", label: "Async + errors", hint: "Resources" },
  {
    id: "context",
    number: "06",
    label: "Context + portals",
    hint: "Ownership",
  },
  { id: "lifecycle", number: "07", label: "Lifecycle", hint: "Cleanup" },
  { id: "api", number: "08", label: "API index", hint: "Reference" },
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
];
