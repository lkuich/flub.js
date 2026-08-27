# Conformance and lifecycle testing

`npm run test:conformance` runs the framework against a real headless Chromium
page. It is a regression gate, not a cross-framework benchmark.

## Workloads

- 10,000 complete `mount()` and disposal cycles. Every cycle owns an effect,
  cleanup, DOM event listener, and native node.
- 2,000 keyed records through 50 reverse/rotate and value-update passes. Node
  identity must survive, removed records must clean up once, and final disposal
  must clean every remaining record.
- 500 reactive failures followed by `ErrorBoundary` resets. Each failed subtree
  and the final healthy subtree must be disposed exactly once.
- 500 sequential resource source changes. Every superseded `AbortSignal` must
  abort, only the final value may commit, and disposal must remove the source
  subscription.
- 250 portal removal/recreation cycles. Context and mount timing must survive,
  portal nodes must disappear, and unrelated target nodes must remain intact.
- Owned timer shutdown and direct owner-tree checks after disposal.

The harness also keeps weak references to sampled native nodes. After all strong
references should be gone, Playwright requests garbage collection twice and the
test verifies:

- no sampled detached node remains reachable;
- Chromium's DOM-node count returns to its baseline;
- Chromium's DOM event-listener count returns to its baseline.

Observer removal is checked behaviorally by writing to source signals after
their effects and resources have been disposed and asserting that no work runs.

## Budgets

Timing and memory tolerances live in `tests/performance-budgets.json` and are
enforced in CI through `npm run check`. The budgets deliberately leave room for
shared CI machines while remaining low enough to catch order-of-magnitude
regressions. Change them only alongside an explained runtime or workload change.

Correctness tests still run independently in Chromium, Firefox, and WebKit. The
conformance harness uses Chromium because its DevTools protocol exposes precise
DOM and event-listener counters in addition to forced garbage collection.
