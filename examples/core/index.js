import { Btn, Column, Row, Text, mount, signal } from "/src/index.ts";

mount(document.body, Counter);

function Counter() {
  const count = signal(0);

  return Column({
    gap: 16,
    align: "center",
    children: [
      Text({ as: "h1", children: () => `Count: ${count()}` }),
      Row({
        gap: 8,
        children: [
          Btn({
            children: "−",
            onClick: () => count.update((value) => value - 1),
          }),
          Btn({
            children: "+",
            onClick: () => count.update((value) => value + 1),
          }),
        ],
      }),
    ],
  });
}
