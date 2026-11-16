<!-- Generated from docs/agent by npm run agent:docs. Do not edit directly. -->

# App recipes

These examples use named element factories. They preserve native element prop
types without a custom generic wrapper.

## Conditional content

```ts
import { Button, P, Show, signal } from "flub.js";

const open = signal(false);
const view = [
  Button({ text: "Toggle", onClick: () => open.update((value) => !value) }),
  Show(open, () => P({ text: "Visible" })),
];
```

## Keyed list

```ts
import { For, Li, Ul, signal } from "flub.js";

type Todo = { id: string; title: string };
const todos = signal<Todo[]>([]);

const list = Ul({
  children: For(todos, (todo) => Li({ text: () => todo().title }), {
    key: (todo) => todo.id,
    fallback: () => Li({ text: "No todos" }),
  }),
});
```

`item` and `index` passed to `For` are accessors. Read them inside reactive
bindings so reused rows receive new data after an update.

## Controlled input

```ts
import { Input, signal } from "flub.js";

const name = signal("");
const input = Input({
  value: name,
  onInput: (event) => name.set(event.currentTarget.value),
});
```

## Async resource

```ts
import { P, Show, resource, signal } from "flub.js";

const userId = signal("ada");
const user = resource(userId, async (id, { signal }) => {
  const response = await fetch(`/api/users/${id}`, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return (await response.json()) as { name: string };
});

const profile = Show(
  user.loading,
  () => P({ text: "Loading…" }),
  () => P({ text: () => user.value()?.name ?? "Not found" }),
);
```

## Context

```ts
import { P, component, createContext, provide, useContext } from "flub.js";

const Locale = createContext("en");
const Greeting = () => P({ text: `Locale: ${useContext(Locale)}` });
const app = () => provide(Locale, "fr", () => component(Greeting));
```

## Lifecycle and third-party code

```ts
import { Div, onMount } from "flub.js";

function Chart() {
  const host = Div();
  onMount(() => {
    const chart = createChart(host);
    return () => chart.destroy();
  });
  return host;
}
```

Prefer a `ref` when setup belongs directly to one element. A ref may also
return a cleanup.
