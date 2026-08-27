# Changelog

- Added opt-in static HTML rendering through `@flub/static`, including a Vite
  page plugin and deterministic initial rendering for reactive bindings,
  `Show`, `For`, boundaries, and portals.
- Added `enhance()` for owned progressive enhancement of existing DOM without
  replacing static markup.
- Converted the field guide to build-time HTML with progressively enhanced and
  lazy-loaded interactive examples.
- Added typed factories for every modern HTML element, a dedicated `elements`
  entry point, and an expanded unstyled component layer for layout, typography,
  forms, collections, disclosure, dialogs, and live regions.
- Added owner-aware `ErrorBoundary` containment and a configurable unhandled
  error hook.
- Added abortable, race-safe `resource()` state with boundary integration.
- Added owner-inherited context and ownership-preserving portals.
- Replaced the basic playground with a responsive, interactive field guide
  built entirely with flub.
- Added a browser conformance gate covering high-volume lifecycle churn, keyed
  identity, recovery, cancellation, portals, forced garbage collection, and
  committed performance budgets.
- Replaced whole-component `setState` rerendering with fine-grained signals,
  computed values, effects, batching, and deterministic ownership cleanup.
- Added stable reactive text, native DOM property semantics, event listeners,
  class/style bindings, SVG namespaces, and explicit mount disposal.
- Added conditional `Show` regions and keyed `For` reconciliation.
- Reworked components around a consistent props-object API.
- Added strict TypeScript declarations, ESM package exports, local Vite
  examples, real-browser and guide smoke tests, CI, package validation, and a
  size budget.

This is a breaking prerelease. See `docs/MIGRATION.md`.
