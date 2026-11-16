---
name: flub
description: Build, edit, debug, test, or statically render applications using flub.js. Use whenever a task imports flub.js, flub.js/core, flub.js/elements, flub.js/components, @flub/static, or asks to translate UI code to flub.
---

# Flub

Use the installed package as the version-specific source of truth. flub is
small enough to inspect directly; do not guess based on React or other virtual
DOM frameworks.

## Load context

1. Locate flub in the current repository or `node_modules/flub.js`.
2. Read `docs/agent/README.md` from that package root.
3. Read the task-specific document it routes to.
4. If behavior is unclear, read the TypeScript runtime files in its prescribed
   dependency order. Prefer source over remembered framework conventions.

If packaged docs are unavailable, preserve these essential rules:

- Components execute once and return native DOM children.
- Invoke a nested stateful component with `component()` to give it an owner.
- A function in a DOM value position is a reactive accessor; an `on*` property
  is an event handler.
- Pass `text: count`, not `text: count()`, when a signal should keep updating.
- Use `Show` for owned conditional branches and keyed `For` for collections.
- Tie external work to ownership with `onMount`, `onCleanup`, refs, or effects.
- Static rendering emits initial HTML; `enhance()` attaches owned behavior to
  existing DOM and does not reconcile or hydrate a component tree.

## Implement and verify

Prefer named element factories and existing components before adding wrappers.
Keep app state inside component instances unless sharing is intentional. Add
browser tests for DOM, lifecycle, and identity behavior; await `nextTick()`
after queued reactive updates. Run the repository's typecheck and focused tests
before handing off.
