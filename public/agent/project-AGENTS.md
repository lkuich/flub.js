<!-- Generated from docs/agent by npm run agent:docs. Do not edit directly. -->

# flub application instructions

Use the installed `flub.js` package as the source of truth. Read
`node_modules/flub.js/docs/agent/README.md`, then its task-specific document.
If an API remains uncertain, inspect the runtime source in the order listed
there; `node_modules/flub.js/src/` is published for this purpose.

- Build native DOM with named factories from `flub.js/elements`.
- Components run once; invoke nested components with `component()`.
- Keep changing values reactive by passing accessors, not accessor results.
- Use `Show` for owned conditional branches and keyed `For` for lists.
- Tie external work to `onMount`, `onCleanup`, a ref cleanup, or an effect.
- Retain and call the cleanup returned by each `mount()` or `enhance()`.
- Do not introduce JSX, a virtual DOM, or React conventions without an explicit
  project decision.

Before handing off a change, run the project's typecheck and relevant browser
tests. Add focused tests for cleanup, keyed identity, and async cancellation
when those behaviors are involved.
