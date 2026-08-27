import {
  Button,
  Canvas,
  Checkbox,
  CodeBlock,
  DescriptionList,
  Div,
  ErrorBoundary,
  For,
  Grid,
  Heading,
  Input,
  Main,
  Show,
  Text,
  TextInput,
  TextareaInput,
  computed,
  enhance,
  mount,
  Portal,
  createContext,
  provide,
  resource,
  signal,
  useContext,
  type Child,
} from "../../src/index.js";

interface Todo {
  id: number;
  title: string;
}

const name = signal<string | null>("Ada");
const todos = signal<Todo[]>([]);
const completed = computed(() => todos().length === 0);
const remoteTodos = resource(
  () => name() ?? "",
  async (query, { signal: abortSignal }) => {
    void abortSignal;
    return [{ id: 1, title: query }];
  },
);
const titleContext = createContext("flub");

const tree: Child = Div({
  class: { complete: completed },
  children: [
    Input({
      value: () => name() ?? "",
      disabled: () => name() === null,
      onInput: (event) => name.set(event.currentTarget.value),
    }),
    Button({ children: "Clear", onClick: () => name.set(null) }),
    Show(
      () => name() !== null,
      () => Text({ children: () => `Hello, ${name()}` }),
    ),
    For(
      todos,
      (todo, index) =>
        Div({
          "data-index": index,
          children: () => `${todo().title} (${index()})`,
        }),
      { key: (todo) => todo.id },
    ),
    ErrorBoundary({
      children: () => Div({ children: () => remoteTodos.value()?.length }),
      fallback: (error, reset) =>
        Button({ children: String(error), onClick: reset }),
    }),
    provide(titleContext, "guide", () =>
      Portal({
        target: document.body,
        children: () => Div({ children: useContext(titleContext) }),
      }),
    ),
  ],
});

const dispose: () => void = mount(document.body, () => tree);
void dispose;
const disposeEnhancement: () => void = enhance(document, () => undefined);
disposeEnhancement();

const canvas: HTMLCanvasElement = Canvas({ width: 640, height: 360 });
const main: HTMLElement = Main({ children: canvas });
const grid: HTMLDivElement = Grid({ columns: "1fr 1fr", children: main });
const heading: HTMLHeadingElement = Heading({ level: 3, children: "Typed" });
const fields: Child = [
  TextareaInput({ label: "Notes", rows: 4 }),
  Checkbox({ label: "Remember me", checked: true }),
];
TextInput({
  onInput: (event) => {
    const value: string = event.currentTarget.value;
    void value;
  },
});
const definitions: HTMLDListElement = DescriptionList({
  items: () => [["DOM", "native"]] as const,
  term: (item) => () => item()[0],
  details: (item) => () => item()[1],
});
const code: HTMLPreElement = CodeBlock({ code: "signal(0)", language: "ts" });
void [grid, heading, fields, definitions, code];
