<!-- Generated from docs/agent by npm run agent:docs. Do not edit directly. -->

# flub.js agent context

This directory is the compact, versioned context pack for coding agents. It
ships with the npm package. Prefer these files and the package's own TypeScript
source over general framework knowledge.

## Route the task

- Building or changing an app: read `mental-model.md` and `recipes.md`.
- Choosing native elements or reusable components: read `components.md`.
- Adding static output: read `static-rendering.md`.
- Testing or debugging: read `testing.md`.
- Translating React-shaped code: read `react-to-flub.md`.
- Contributing to flub itself: also read the repository `AGENTS.md` and
  `docs/DESIGN.md`.

## Read the runtime in dependency order

If behavior is uncertain, inspect the implementation instead of inferring it.
The complete client runtime is intentionally small enough to fit in a modern
LLM context window. Read these files in order:

1. `src/owner.ts` — ownership, lifecycle, cleanup, errors
2. `src/context.ts` — owner-scoped context
3. `src/reactive.ts` — signals, computed values, effects, batching
4. `src/resource.ts` — abortable async state
5. `src/platform.ts` — browser/static platform boundary
6. `src/dom.ts` — native elements, bindings, mounting, enhancement
7. `src/control-flow.ts` — `Show`, `For`, portals, error boundaries
8. `src/elements.ts` — typed native element factories
9. `src/components/` — optional reusable primitives

Static rendering lives in `packages/static/src/`. Public entry points are
assembled in `src/core.ts`, `src/elements.ts`, and `src/components.ts`.

## Package entry points

```ts
import { signal, mount, Div } from "flub.js";
import { effect, Show, For } from "flub.js/core";
import { Button, Svg } from "flub.js/elements";
import { Grid, Field, ModalDialog } from "flub.js/components";
import { renderToString } from "@flub/static";
import { flubStatic } from "@flub/static/vite";
```

Use `flub.js` for normal applications. Narrow entry points make intent and
bundle boundaries obvious.
