<!-- Generated from docs/agent by npm run agent:docs. Do not edit directly. -->

# Mental model

flub is a TypeScript-first, fine-grained DOM framework. It creates native nodes
once, then updates only the properties or structural regions that read changed
signals. There is no virtual DOM, render loop, hook order, or JSX transform.

## Components run once

A component is a function returning a `Child`. Mount a root with `mount()` and
invoke nested components with `component()`:

```ts
import { Button, Div, mount, signal } from "flub.js";

function Counter() {
  const count = signal(0);
  return Div({
    children: [
      Button({ onClick: () => count.update((n) => n + 1), text: "+" }),
      () => `Count: ${count()}`,
    ],
  });
}

mount(document.querySelector("#app")!, Counter);
```

`component(Child, props)` creates an ownership boundary for a nested component.
Calling `Child(props)` directly is only appropriate for a plain helper whose
lifecycle should belong to its caller.

## Values versus accessors

A plain value is applied once. A function in a DOM value position is an
accessor: flub tracks the signals it reads and updates that binding.

```ts
Input({ value: name, disabled: () => saving() });
P({ text: () => `Hello ${name()}` });
Div({ class: { selected: () => selected() } });
```

Event properties are the exception: `onClick`, `onclick`, and `on:event-name`
receive handlers. Do not call a signal while constructing props when the value
must stay reactive; pass the accessor or wrap the expression in a function.

## Reactive state

- `signal(value)` is callable and exposes `.set()`, `.update()`, and `.peek()`.
- `computed(fn)` is lazy and cached; it exposes a read accessor and `.peek()`.
- `effect(fn)` runs immediately, tracks reads, and reruns in a microtask.
- `batch(fn)` groups writes into one flush.
- `untrack(fn)` reads without subscribing.
- `nextTick()` waits for queued effects, which is useful in tests.

Effects are for external work. Prefer reactive DOM bindings for DOM updates.
An effect's `onCleanup()` callbacks run before its next execution and on final
disposal.

## Ownership and cleanup

`mount`, `component`, `createRoot`, structural control flow, and each effect
create owners. Owners form a tree. Disposing a parent disposes children and
runs cleanups in reverse order. `onMount()` runs after insertion; it may return
a cleanup. Event listeners and ref cleanups are automatically owned.

Always retain and call the cleanup returned by `mount()` or `enhance()` when a
root is removed.

## Structural updates

Use `Show()` when a branch should be constructed and disposed as its condition
changes. Use `For()` for collections; its key preserves nodes, focus, and item
owners across reordering. A reactive child `() => Child` is suitable for small
content regions, but it replaces the region whenever its value changes.

## Errors and async work

`ErrorBoundary()` catches errors from its owned subtree, including later effect
and resource failures. `resource(source, fetcher)` aborts the previous request
when its source changes and exposes `value`, `loading`, and `error` accessors.
Reading `resource.value()` throws a current failure so a boundary can render it.
