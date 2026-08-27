export const snippets = {
  counter: `import { Btn, Text, mount, signal } from "flub.js";

mount(document.body, Counter);

function Counter() {
  const count = signal(0);

  return [
    Text({ children: () => \`Count: \${count()}\` }),
    Btn({
      children: "+",
      onClick: () => count.update(n => n + 1),
    }),
  ];
}`,
  reactivity: `const first = signal("Ada");
const last = signal("Lovelace");
const full = computed(() => \`\${first()} \${last()}\`);

effect(() => console.log(full()));

batch(() => {
  first.set("Grace");
  last.set("Hopper");
}); // the effect runs once: “Grace Hopper”`,
  bindings: `Input({
  value: name,
  disabled: () => name() === "",
  class: { invalid: () => !isValid() },
  style: { opacity: () => saving() ? 0.5 : 1 },
  onInput: event => name.set(event.currentTarget.value),
});`,
  controlFlow: `For(
  todos,
  (todo, index) =>
    Row({
      "data-index": index,
      children: () => todo().title,
    }),
  { key: todo => todo.id },
);`,
  resource: `const users = resource(query, async (term, { signal }) => {
  const response = await fetch(\`/api/users?q=\${term}\`, { signal });
  if (!response.ok) throw new Error("Request failed");
  return response.json();
});

Show(users.loading, () => Text({ children: "Loading…" }));
For(() => users.value() ?? [], user => UserRow(user));`,
  context: `const Theme = createContext("paper");

provide(Theme, "night", () => App());

function Toolbar() {
  const theme = useContext(Theme);
  return Text({ children: \`Theme: \${theme}\` });
}`,
  portal: `Portal({
  target: document.body,
  children: () => Modal(),
});

// Modal keeps the context, error boundary,
// and cleanup scope of its logical parent.`,
  lifecycle: `function Clock() {
  const time = signal(new Date());

  onMount(() => {
    const timer = setInterval(
      () => time.set(new Date()),
      1_000,
    );
    return () => clearInterval(timer);
  });

  return Text({
    children: () => time().toLocaleTimeString(),
  });
}`,
} as const;
