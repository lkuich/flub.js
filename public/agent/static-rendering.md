<!-- Generated from docs/agent by npm run agent:docs. Do not edit directly. -->

# Opt-in static rendering

Static rendering is an additive build mode. A normal flub app still mounts and
updates native DOM exactly as before. Install `@flub/static` only for routes
that should emit initial HTML during the Vite build.

## Vite setup

```ts
// vite.config.ts
import { defineConfig } from "vite";
import { flubStatic } from "@flub/static/vite";

export default defineConfig({
  plugins: [flubStatic({ pages: { "index.html": "./src/page.ts" } })],
});
```

Place `<!--flub-static-->` in the HTML body. The page entry exports a default
function returning a flub `Child`:

```ts
// src/page.ts
import { H1, Main, P } from "flub.js";

export default () =>
  Main({ children: [H1({ text: "Notes" }), P({ text: "Fast by default." })] });
```

The static renderer executes components once and serializes their initial DOM.
Effects, event binding, refs, and mount callbacks do not run on the server.
Reactive bindings read their current value once. `Show` and `For` render their
current branch/items.

## Add behavior without changing markup

Use `enhance()` in a browser entry to attach owned listeners or effects to
specific existing nodes:

```ts
import { enhance } from "flub.js";

const dispose = enhance(document, (root) => {
  const button = root.querySelector<HTMLButtonElement>("[data-menu]");
  const menu = root.querySelector<HTMLElement>("#menu");
  if (!button || !menu) return;

  const toggle = () => (menu.hidden = !menu.hidden);
  button.addEventListener("click", toggle);
  return () => button.removeEventListener("click", toggle);
});
```

This is enhancement, not tree hydration. It leaves server-rendered nodes in
place and owns only the behavior created inside setup. Mount a separate dynamic
island when a region needs full client-side rendering.

For direct rendering in Node, import `renderToString` from `@flub/static`.
Inspect `packages/static/src/` for the installed version's exact serializer and
Vite plugin behavior.
