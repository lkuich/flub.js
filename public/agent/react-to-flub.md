<!-- Generated from docs/agent by npm run agent:docs. Do not edit directly. -->

# Translating React-shaped code

Translate intent, not syntax. flub does not rerun components, diff trees, or
implement hooks.

| React idea            | flub equivalent                                |
| --------------------- | ---------------------------------------------- |
| `useState`            | `signal` in the component body                 |
| `useMemo`             | `computed`                                     |
| `useEffect`           | `effect`, `onMount`, and `onCleanup`           |
| conditional JSX       | `Show` for an owned branch                     |
| array `.map()` JSX    | keyed `For`                                    |
| Context provider/hook | `provide` / `useContext`                       |
| error boundary class  | `ErrorBoundary`                                |
| portal                | `Portal`                                       |
| ref callback          | `ref` prop, which may return cleanup           |
| SSR hydration         | static HTML plus `enhance`, or mounted islands |

## Common mistakes

Do not put signals in module scope unless the state is intentionally shared.
Component bodies run once, so local signals naturally persist for that
component instance.

Do not write `text: count()` when the text should update. Write `text: count`
or `text: () => format(count())`.

Do not return a whole new subtree from a reactive child for a keyed collection.
Use `For` so rows keep their native nodes and owners.

Do not call nested stateful components as ordinary functions. Use
`component(Child, props)` to establish cleanup, context, and error ownership.

Do not add manual dependency arrays. Dependencies are the signals actually read
during `computed` or `effect` execution.
