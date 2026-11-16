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
  staticRendering: `// vite.config.ts
import { flubStatic } from "@flub/static/vite";

export default {
  plugins: [flubStatic({
    pages: { "index.html": "src/page.ts" },
  })],
};

// src/page.ts
export default function Page() {
  return Main({ children: "Rendered at build time" });
}`,
  elements: `import { Article, H2, P } from "flub.js/elements";

const Feature = Article({
  class: "feature",
  children: [
    H2({ children: "Native by default" }),
    P({ children: "Every helper returns its exact DOM type." }),
  ],
});`,
  componentLayout: `import { Cluster, Grid, Heading } from "flub.js/components";

Grid({
  columns: "repeat(auto-fit, minmax(14rem, 1fr))",
  gap: 16,
  children: cards.map(card =>
    Cluster({ gap: 8, children: [Heading(card), card.body] }),
  ),
});`,
  componentForm: `ManagedForm({
  fields: [
    TextInput({ name: "name", label: "Name", hint: "Publicly visible" }),
    SelectInput({ name: "role", label: "Role", items: roles }),
    Switch({ name: "updates", label: "Product updates" }),
  ],
  onSubmit: (_event, values) => save(values),
});`,
  componentDialog: `const open = signal(false);

ModalDialog({
  open,
  onDismiss: () => open.set(false),
  "aria-labelledby": "dialog-title",
  children: [
    Heading({ id: "dialog-title", children: "Native dialog" }),
    Btn({ onClick: () => open.set(false), children: "Close" }),
  ],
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
  agentContext: `# AGENTS.md

Read node_modules/flub.js/docs/agent/README.md.

If an API is unclear, inspect the installed source in
node_modules/flub.js/src/. Components run once; keep
changing values reactive by passing accessors. Use Show
for owned branches and keyed For for collections.`,
} as const;
