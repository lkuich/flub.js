import { afterEach, describe, expect, it, vi } from "vitest";

import {
  Breadcrumbs,
  Checkbox,
  DescriptionList,
  Disclosure,
  Grid,
  Heading,
  ModalDialog,
  SelectInput,
  TextInput,
  VisuallyHidden,
} from "../../src/components.js";
import { mount } from "../../src/dom.js";
import {
  Article,
  Canvas,
  H1,
  Main,
  Table,
  Tbody,
  Td,
  Tr,
} from "../../src/elements.js";
import { nextTick, signal } from "../../src/reactive.js";

let dispose: (() => void) | undefined;

afterEach(() => {
  dispose?.();
  dispose = undefined;
  document.body.replaceChildren();
});

describe("element catalog", () => {
  it("creates semantic elements with their precise native types", () => {
    const canvas: HTMLCanvasElement = Canvas({ width: 320, height: 180 });
    const table: HTMLTableElement = Table({
      children: Tbody({
        children: Tr({ children: Td({ children: "native cells" }) }),
      }),
    });

    dispose = mount(document.body, () =>
      Main({
        children: [
          Article({ children: H1({ children: "Catalog" }) }),
          canvas,
          table,
        ],
      }),
    );

    expect(document.querySelector("main article h1")?.textContent).toBe(
      "Catalog",
    );
    expect(canvas.width).toBe(320);
    expect(document.querySelector("tbody td")?.textContent).toBe(
      "native cells",
    );
  });
});

describe("component primitives", () => {
  it("merges layout defaults with caller styles and reactive values", async () => {
    const gap = signal(8);
    let grid!: HTMLDivElement;

    dispose = mount(document.body, () => {
      grid = Grid({
        columns: "repeat(2, 1fr)",
        gap,
        style: { alignItems: "start", display: "inline-grid" },
      });
      return grid;
    });

    expect(grid.style.gridTemplateColumns).toBe("repeat(2, 1fr)");
    expect(grid.style.display).toBe("inline-grid");
    expect(grid.style.gap).toBe("8px");
    gap.set(12);
    await nextTick();
    expect(grid.style.gap).toBe("12px");
  });

  it("provides semantic typography and visually hidden content", () => {
    const heading = Heading({ level: 4, children: "Details" });
    const hidden = VisuallyHidden({ children: "Screen reader note" });
    expect(heading.tagName).toBe("H4");
    expect(hidden.style.position).toBe("absolute");
    expect(hidden.textContent).toBe("Screen reader note");
  });

  it("wires field labels, hints, errors, and choices", () => {
    dispose = mount(document.body, () => [
      TextInput({
        name: "email",
        label: "Email",
        hint: "Used for receipts.",
        error: "Enter a valid address.",
      }),
      SelectInput({
        label: "Plan",
        items: [
          { value: "starter", label: "Starter" },
          { value: "pro", label: "Pro" },
        ],
      }),
      Checkbox({ name: "terms", label: "Accept terms" }),
    ]);

    const email = document.querySelector<HTMLInputElement>(
      'input[name="email"]',
    );
    expect(email?.labels?.[0]?.textContent).toBe("Email");
    expect(email?.getAttribute("aria-describedby")).toContain("-hint");
    expect(email?.getAttribute("aria-describedby")).toContain("-error");
    expect(email?.getAttribute("aria-invalid")).toBe("true");
    expect(document.querySelectorAll("select option")).toHaveLength(2);
    expect(
      document.querySelector<HTMLInputElement>('input[name="terms"]')?.labels
        ?.length,
    ).toBe(1);
  });

  it("renders semantic collection and disclosure patterns", () => {
    const facts = signal([
      { id: 1, term: "DOM", detail: "Native" },
      { id: 2, term: "Updates", detail: "Fine-grained" },
    ]);

    dispose = mount(document.body, () => [
      DescriptionList({
        items: facts,
        key: (item) => item.id,
        term: (item) => () => item().term,
        details: (item) => () => item().detail,
      }),
      Breadcrumbs({
        items: [
          { href: "/", label: "Home" },
          { label: "Components", current: true },
        ],
      }),
      Disclosure({ summary: "More", children: "The details." }),
    ]);

    expect(document.querySelectorAll("dl dt")).toHaveLength(2);
    expect(document.querySelector('[aria-current="page"]')?.textContent).toBe(
      "Components",
    );
    expect(document.querySelector("summary")?.textContent).toBe("More");
  });

  it("synchronizes and cleans up controlled native dialogs", async () => {
    const open = signal(false);
    const dismiss = vi.fn(() => open.set(false));
    let dialog!: HTMLDialogElement;

    dispose = mount(document.body, () => {
      dialog = ModalDialog({ open, onDismiss: dismiss, children: "Hello" });
      return dialog;
    });

    open.set(true);
    await nextTick();
    expect(dialog.open).toBe(true);

    dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
    await nextTick();
    expect(dismiss).toHaveBeenCalledOnce();
    expect(dialog.open).toBe(false);

    open.set(true);
    await nextTick();
    dispose();
    dispose = undefined;
    expect(dialog.open).toBe(false);
  });
});
