# flub v2 design

flub v2 is a DOM microframework. In the browser it constructs real DOM once and
uses fine-grained signals to update only the values that changed. An optional
companion package can evaluate the same component model into static HTML.

## Principles

- No virtual DOM and no general tree-diffing algorithm.
- No compiler is required; reactive values are explicit accessor functions.
- Components are invoked explicitly. A function used as a child is therefore
  always a reactive value, never an implicit component.
- Every effect and dynamic region has an owner and deterministic cleanup.
- Errors travel through the owner tree to the nearest `ErrorBoundary`.
- Resources abort superseded work and never commit stale async results.
- Context values inherit through owners rather than physical DOM ancestry.
- Portals move DOM placement without breaking ownership, context, or cleanup.
- DOM identity is stable unless `Show` changes branch or `For` removes an item.
- HTML properties, attributes, events, styles, and namespaces use native DOM
  semantics.
- The browser runtime has no production dependencies and ships as standard ESM.
- Static rendering is explicit build tooling. It does not change `mount()` or
  add a browser dependency.

## Initial scope

The supported application model is client-rendered widgets, islands, internal
tools, and small-to-medium browser applications.

The following are explicit non-goals for v2:

- General-purpose request-time server rendering or full-tree hydration
- A router or data-fetching framework
- Suspense or concurrent rendering
- A JSX compiler
- A comprehensive styled component library
- Internet Explorer or legacy non-module browsers

## Static rendering boundary

`@flub/static` renders an initial component tree during a build. Reactive reads,
`Show`, and `For` are evaluated once. Effects, refs, and event listeners are not
run because build output has no browser lifecycle.

Static markup is deliberately not hydrated. `enhance()` attaches owned behavior
to existing DOM without replacing it, while `mount()` remains available for
interactive islands. This keeps browser behavior and bundle cost explicit.

## Function conventions

Components are ordinary functions and are called explicitly:

```ts
function Heading() {
  return H({ h: 1, children: "Hello" });
}

Div({ children: Heading() });
```

A function in a DOM value position is an accessor and is tracked reactively:

```ts
Text({ children: () => `Count: ${count()}` });
```

Use `component(Heading)` when a distinct cleanup and lifecycle scope is useful.

## Compatibility

v2 is intentionally a new major version. The v1 `setState` rerendering and
`useCreation` APIs are not carried forward because their replacement semantics
cannot preserve DOM or component identity.
