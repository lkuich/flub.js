# Migrating from flub v1

v2 is a deliberate breaking release. Its state model constructs components
once rather than rerunning them and replacing their root DOM.

## Mounting

```js
// v1
App(document.body, { children: [Counter] });

// v2
const dispose = mount(document.body, Counter);
```

Call `dispose()` when the owning application or integration is removed.

## State

```js
// v1
function Counter({ count = 0 }, { setState }) {
  return Button({ text: count, onclick: () => setState({ count: count + 1 }) });
}

// v2
function Counter() {
  const count = signal(0);
  return Button({
    children: () => count(),
    onClick: () => count.update((n) => n + 1),
  });
}
```

Signals update their exact dependent text or property. They do not merge state
objects or rerun the component.

## Lifecycle

Replace `useCreation` with explicit lifecycle ownership:

```js
onMount(() => {
  const subscription = subscribe();
  return () => subscription.close();
});
```

`onCleanup` can also be used directly and inside effects. Cleanup runs before
an effect reruns and when its owner is disposed.

## Components and reactive functions

v1 treated function children as components. v2 reserves function values for
reactive accessors, so invoke components explicitly:

```js
Div({ children: Heading() });
Div({ children: () => currentTitle() });
```

Use `component(Heading)` to give a static nested component an independent
lifecycle scope.

## Component helpers

The positional component API has been replaced by consistent props objects:

```js
// v1
Row([Text("Hello")], { gap: "12px", alignItems: "center" });

// v2
Row({ children: [Text({ children: "Hello" })], gap: 12, align: "center" });
```

Use `Show` for conditional structure and keyed `For` for lists. Plain reactive
text and properties should use accessors rather than either control primitive.
