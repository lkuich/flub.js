# flub.js contributor guide

This repository contains the `flub.js` DOM runtime, the optional
`@flub/static` renderer, tests, and the guide application.

## Read before editing

Start with `docs/agent/README.md`. It routes tasks to the smallest useful set
of docs and lists the runtime source in dependency order. When documentation
and implementation disagree, the TypeScript in `src/` is authoritative.

## Runtime invariants

- flub renders native DOM directly; do not introduce a virtual DOM.
- A component is a function that runs once. Call nested components with
  `component(Child, props)` so they receive an owner.
- Functions in DOM value positions are reactive accessors. Event handlers are
  only functions on `on*` properties.
- `Show` owns conditional branches and `For` owns keyed list items. Do not
  replace them with reactive children when lifecycle or identity matters.
- Every effect, listener, ref cleanup, resource, branch, and list item belongs
  to an owner. Preserve disposal behavior in every change.
- Static rendering emits initial HTML. `enhance()` attaches behavior to
  existing markup; it does not hydrate or reconcile a component tree.
- Keep the core explicit and small enough to inspect in one context window.

## Commands

- `npm run check` — complete release gate
- `npm test` — unit and browser tests
- `npm run test:unit` / `npm run test:browser` — focused suites
- `npm run agent:docs` — regenerate public LLM documents
- `npm run agent:docs:check` — verify generated agent documents
- `npm run eval:agents` — validate the agent evaluation corpus

Public behavior changes require focused tests, JSDoc on the public API, and an
update to the relevant file in `docs/agent/`. Do not relax size budgets without
measuring the production output and explaining the change.

Generated files under `public/agent/`, `public/llms.txt`, and
`public/llms-full.txt` must be changed through `npm run agent:docs`.
