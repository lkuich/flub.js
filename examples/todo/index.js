import {
  Btn,
  Column,
  List,
  ManagedForm,
  Text,
  TextInput,
  mount,
  signal,
} from "/src/index.ts";

mount(document.body, TodoList);

function TodoList() {
  const todos = signal([]);
  let nextId = 1;

  return Column({
    gap: 16,
    children: [
      Text({ as: "h1", children: "Todos" }),
      ManagedForm({
        fields: TextInput({
          name: "item",
          placeholder: "What needs doing?",
          label: "New todo",
        }),
        children: Btn({ type: "submit", children: "Add" }),
        onSubmit: (event, values) => {
          const title =
            typeof values.item === "string" ? values.item.trim() : "";
          if (!title) return;
          todos.update((items) => [...items, { id: nextId++, title }]);
          event.currentTarget.reset();
        },
      }),
      List({
        items: todos,
        key: (todo) => todo.id,
        render: (todo) => () => todo().title,
        fallback: () => Text({ children: "Nothing here yet." }),
      }),
    ],
  });
}
