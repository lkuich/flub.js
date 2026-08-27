# @flub/static

Opt-in static rendering for flub.js. Normal browser applications continue to
use `mount()` and do not install this package.

```bash
npm install -D @flub/static
```

```ts
import { defineConfig } from "vite";
import { flubStatic } from "@flub/static/vite";

export default defineConfig({
  plugins: [
    flubStatic({
      pages: { "index.html": "src/page.ts" },
    }),
  ],
});
```

Put `<!--flub-static-->` in the page body. The page entry should default-export
a flub component:

```ts
// src/page.ts
import { Main, Text } from "flub.js";

export default function Page() {
  return Main({ children: Text({ children: "Readable before JavaScript" }) });
}
```

Reactive values and structural primitives render their initial state. Effects,
refs, and event listeners are skipped. Add an ordinary module script when the
page needs progressive enhancement:

```ts
import { enhance, onCleanup } from "flub.js";

enhance(document, () => {
  const button = document.querySelector("button");
  const onClick = () => console.log("enhanced");
  button?.addEventListener("click", onClick);
  onCleanup(() => button?.removeEventListener("click", onClick));
});
```

This is progressive enhancement, not hydration: existing nodes are retained.
Use `mount()` for independently interactive islands that own their DOM.
