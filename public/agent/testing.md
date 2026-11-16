<!-- Generated from docs/agent by npm run agent:docs. Do not edit directly. -->

# Testing and debugging

Test DOM behavior in a real browser. flub uses Vitest browser mode with
Playwright for bindings, events, focus, ownership, and structural updates. Use
unit tests for signal graph behavior that does not require DOM.

## Reliable reactive tests

Effects run immediately, then batch subsequent reruns into a microtask. After a
signal write, await `nextTick()` before asserting effect-driven work:

```ts
const count = signal(0);
let observed = -1;
effect(() => (observed = count()));

count.set(2);
await nextTick();
expect(observed).toBe(2);
```

DOM property bindings also use effects, so await a tick after writes unless the
API explicitly updates synchronously.

## Verify lifecycle behavior

For components that allocate external work, assert both rerun cleanup and root
disposal. Keep the function returned by `mount()`:

```ts
const dispose = mount(host, App);
// interact and assert
dispose();
// assert listeners/subscriptions were removed
```

For `For`, test insertion, deletion, and reordering with stable keys. Verify
node identity or focus when that is the reason for keyed rendering. For
`resource`, test stale-result suppression and `AbortSignal` cancellation.

## Repository checks

- `npm run test:unit`
- `npm run test:browser`
- `npm run test:static-output`
- `npm run test:conformance`
- `npm run check` before handing off a framework change

When behavior remains surprising, read the relevant runtime source listed in
`docs/agent/README.md`. A minimized reproduction should generally fit in one
component and one focused test.
