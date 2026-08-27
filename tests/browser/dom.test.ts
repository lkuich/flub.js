import { afterEach, describe, expect, it, vi } from "vitest";

import {
  Btn,
  ManagedForm,
  Row,
  Text,
  TextInput,
} from "../../src/components.js";
import { createContext, provide, useContext } from "../../src/context.js";
import { ErrorBoundary, For, Portal, Show } from "../../src/control-flow.js";
import { component, element, enhance, mount } from "../../src/dom.js";
import {
  Button,
  Div,
  Input,
  Option,
  Select,
  Span,
  Svg,
} from "../../src/elements.js";
import { onCleanup, onMount } from "../../src/owner.js";
import { nextTick, signal } from "../../src/reactive.js";
import { resource } from "../../src/resource.js";

let dispose: (() => void) | undefined;

afterEach(() => {
  dispose?.();
  dispose = undefined;
  document.body.replaceChildren();
});

describe("reactive DOM", () => {
  it("enhances existing DOM without replacing it", () => {
    const button = document.createElement("button");
    button.textContent = "Existing";
    document.body.append(button);
    const mounted = vi.fn();
    const cleaned = vi.fn();
    const clicked = vi.fn();

    dispose = enhance(document, () => {
      onMount(mounted);
      onCleanup(cleaned);
      button.addEventListener("click", clicked);
      return () => button.removeEventListener("click", clicked);
    });

    expect(document.querySelector("button")).toBe(button);
    expect(mounted).toHaveBeenCalledOnce();
    button.click();
    expect(clicked).toHaveBeenCalledOnce();

    dispose();
    dispose = undefined;
    button.click();
    expect(clicked).toHaveBeenCalledOnce();
    expect(cleaned).toHaveBeenCalledOnce();
    expect(document.querySelector("button")).toBe(button);
  });

  it("updates text while preserving element and text-node identity", async () => {
    const count = signal(0);
    let paragraph!: HTMLElement;

    dispose = mount(document.body, () => {
      paragraph = Text({ children: () => `Count: ${count()}` });
      return paragraph;
    });

    const textNode = paragraph.childNodes[1];
    count.set(1);
    await nextTick();

    expect(paragraph.textContent).toBe("Count: 1");
    expect(paragraph.childNodes[1]).toBe(textNode);
    expect(document.body.contains(paragraph)).toBe(true);
  });

  it("preserves the node returned repeatedly by a reactive child", async () => {
    const refresh = signal(0);
    const input = Input({ value: "stable" });

    dispose = mount(document.body, () =>
      Div({
        children: () => {
          refresh();
          return input;
        },
      }),
    );

    input.focus();
    refresh.set(1);
    await nextTick();

    expect(document.activeElement).toBe(input);
    expect(document.body.contains(input)).toBe(true);
  });

  it("applies refs after the other properties", () => {
    let valueAtRef = "";
    const ref = vi.fn((input: HTMLInputElement) => {
      valueAtRef = input.value;
    });
    dispose = mount(document.body, () => Input({ ref, value: "ready" }));
    expect(ref).toHaveBeenCalledOnce();
    expect(valueAtRef).toBe("ready");
  });

  it("preserves focus when sibling state changes", async () => {
    const count = signal(0);
    let input!: HTMLInputElement;
    let button!: HTMLButtonElement;

    dispose = mount(document.body, () => {
      input = Input({ value: "editable" });
      button = Btn({
        children: "+",
        onClick: () => count.update((value) => value + 1),
      });
      return Row({
        children: [input, Text({ children: () => count() }), button],
      });
    });

    input.focus();
    button.click();
    await nextTick();

    expect(document.activeElement).toBe(input);
    expect(input.value).toBe("editable");
    expect(document.body.contains(button)).toBe(true);
  });

  it("uses boolean DOM semantics and removes nullish attributes", async () => {
    const disabled = signal(false);
    const title = signal<string | null>("available");
    let button!: HTMLButtonElement;

    dispose = mount(document.body, () => {
      button = Button({ disabled, title });
      return button;
    });

    expect(button.disabled).toBe(false);
    expect(button.hasAttribute("disabled")).toBe(false);
    disabled.set(true);
    title.set(null);
    await nextTick();

    expect(button.disabled).toBe(true);
    expect(button.getAttribute("disabled")).toBe("");
    expect(button.hasAttribute("title")).toBe(false);
  });

  it("selects an initial and reactive value after creating options", async () => {
    const selected = signal("two");
    let select!: HTMLSelectElement;

    dispose = mount(document.body, () => {
      select = Select({
        value: selected,
        children: [
          Option({ value: "one", children: "One" }),
          Option({ value: "two", children: "Two" }),
        ],
      });
      return select;
    });

    expect(select.value).toBe("two");
    selected.set("one");
    await nextTick();
    expect(select.value).toBe("one");
  });

  it("tracks nested class and style accessors", async () => {
    const active = signal(false);
    const gap = signal(0);
    let div!: HTMLDivElement;

    dispose = mount(document.body, () => {
      div = Div({
        class: { active, quiet: true },
        style: { gap, display: "flex" },
      });
      return div;
    });

    expect(div.className).toBe("quiet");
    expect(div.style.gap).toBe("0px");
    active.set(true);
    gap.set(4);
    await nextTick();

    expect(div.className).toBe("active quiet");
    expect(div.style.gap).toBe("4px");
  });

  it("rejects string event attributes", () => {
    expect(() =>
      element("button", {
        onclick: "alert('no')" as unknown as EventListener,
      }),
    ).toThrow(/must be a function/);
  });

  it("normalizes zero and nested iterable children", () => {
    dispose = mount(document.body, () =>
      Div({ children: [0, ["a", null, false, [2]]] }),
    );
    expect(document.body.textContent).toBe("0a2");
  });

  it("creates SVG elements in the SVG namespace", () => {
    let svg!: SVGSVGElement;
    dispose = mount(document.body, () => {
      svg = Svg("svg", {
        viewBox: "0 0 10 10",
        children: Svg("circle", { cx: 5, cy: 5, r: 5 }),
      });
      return svg;
    });

    expect(svg.namespaceURI).toBe("http://www.w3.org/2000/svg");
    expect(svg.firstElementChild?.namespaceURI).toBe(
      "http://www.w3.org/2000/svg",
    );
    expect(svg.getAttribute("viewBox")).toBe("0 0 10 10");
  });

  it("mounts into a shadow root", () => {
    const host = document.createElement("div");
    document.body.append(host);
    const shadow = host.attachShadow({ mode: "open" });

    dispose = mount(shadow, () => Text({ children: "inside" }));
    expect(shadow.textContent).toBe("inside");
  });
});

describe("ownership and control flow", () => {
  it("mounts and cleans components exactly once", () => {
    const mounted = vi.fn();
    const cleaned = vi.fn();

    function ChildComponent() {
      onMount(mounted);
      onCleanup(cleaned);
      return Span({ children: "child" });
    }

    dispose = mount(document.body, () => component(ChildComponent));
    expect(mounted).toHaveBeenCalledTimes(1);
    dispose();
    dispose = undefined;
    expect(cleaned).toHaveBeenCalledTimes(1);
    expect(document.body.textContent).toBe("");
  });

  it("disposes the inactive Show branch", async () => {
    const visible = signal(1);
    const cleanup = vi.fn();
    const render = vi.fn(() => {
      onCleanup(cleanup);
      return Div({ children: "visible" });
    });

    dispose = mount(document.body, () =>
      Show(visible, render, () => Div({ children: "hidden" })),
    );

    const visibleNode = document.querySelector("div");
    visible.set(2);
    await nextTick();
    expect(document.querySelector("div")).toBe(visibleNode);
    expect(render).toHaveBeenCalledOnce();
    expect(cleanup).not.toHaveBeenCalled();

    visible.set(0);
    await nextTick();
    expect(document.body.textContent).toBe("hidden");
    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  it("moves keyed list nodes and reactively updates item values", async () => {
    interface Item {
      id: number;
      label: string;
    }

    const items = signal<Item[]>([
      { id: 1, label: "one" },
      { id: 2, label: "two" },
      { id: 3, label: "three" },
    ]);

    dispose = mount(document.body, () =>
      Div({
        children: For(
          items,
          (item) =>
            Div({ "data-id": () => item().id, children: () => item().label }),
          { key: (item) => item.id },
        ),
      }),
    );

    const original = [...document.querySelectorAll("[data-id]")];
    items.set([
      { id: 3, label: "THREE" },
      { id: 1, label: "ONE" },
      { id: 2, label: "TWO" },
    ]);
    await nextTick();

    const reordered = [...document.querySelectorAll("[data-id]")];
    expect(reordered).toEqual([original[2], original[0], original[1]]);
    expect(reordered.map((node) => node.textContent)).toEqual([
      "THREE",
      "ONE",
      "TWO",
    ]);
  });

  it("renders a For fallback and rejects duplicate keys", async () => {
    const items = signal<Array<{ id: number }>>([]);
    dispose = mount(document.body, () =>
      For(items, (item) => Span({ children: () => item().id }), {
        key: (item) => item.id,
        fallback: () => Span({ children: "empty" }),
      }),
    );
    expect(document.body.textContent).toBe("empty");

    items.set([{ id: 1 }]);
    await nextTick();
    expect(document.body.textContent).toBe("1");

    const duplicateItems = signal([{ id: 1 }, { id: 1 }]);
    expect(() =>
      mount(document.createElement("div"), () =>
        For(duplicateItems, (item) => Span({ children: () => item().id }), {
          key: (item) => item.id,
        }),
      ),
    ).toThrow(/duplicate key/);
  });

  it("contains reactive rendering failures and resets with a fresh owner", async () => {
    const explode = signal(false);
    const cleaned = vi.fn();
    let reset!: () => void;

    dispose = mount(document.body, () =>
      ErrorBoundary({
        children: () => {
          onCleanup(cleaned);
          return Text({
            children: () => {
              if (explode()) throw new Error("render failed");
              return "healthy";
            },
          });
        },
        fallback: (error, retry) => {
          reset = retry;
          return Text({ children: (error as Error).message });
        },
      }),
    );

    expect(document.body.textContent).toBe("healthy");
    explode.set(true);
    await nextTick();

    expect(document.body.textContent).toBe("render failed");
    expect(cleaned).toHaveBeenCalledOnce();

    explode.set(false);
    reset();
    expect(document.body.textContent).toBe("healthy");
  });

  it("sends a failed fallback to the next boundary", () => {
    dispose = mount(document.body, () =>
      ErrorBoundary({
        children: () =>
          ErrorBoundary({
            children: () => {
              throw new Error("child failed");
            },
            fallback: () => {
              throw new Error("fallback failed");
            },
          }),
        fallback: (error) =>
          Text({ children: `outer: ${(error as Error).message}` }),
      }),
    );

    expect(document.body.textContent).toBe("outer: fallback failed");
  });

  it("contains onMount failures", () => {
    dispose = mount(document.body, () =>
      ErrorBoundary({
        children: () => {
          onMount(() => {
            throw new Error("mount failed");
          });
          return Text({ children: "content" });
        },
        fallback: (error) => Text({ children: (error as Error).message }),
      }),
    );

    expect(document.body.textContent).toBe("mount failed");
  });

  it("keeps initial uncontained mount failures synchronous", () => {
    expect(() =>
      mount(document.body, () => {
        onMount(() => {
          throw new Error("uncontained mount failed");
        });
        return Text({ children: "content" });
      }),
    ).toThrow("uncontained mount failed");
    expect(document.body.textContent).toBe("");
  });

  it("contains structural errors from keyed regions", async () => {
    const items = signal([{ id: 1 }]);

    dispose = mount(document.body, () =>
      ErrorBoundary({
        children: () =>
          For(items, (item) => Text({ children: () => item().id }), {
            key: (item) => item.id,
          }),
        fallback: (error) => Text({ children: (error as Error).message }),
      }),
    );

    items.set([{ id: 1 }, { id: 1 }]);
    await nextTick();
    expect(document.body.textContent).toMatch(/duplicate key 1/);
  });

  it("routes consumed resource failures through an error boundary", async () => {
    let rejectRequest!: (error: unknown) => void;

    dispose = mount(document.body, () =>
      ErrorBoundary({
        children: () => {
          const data = resource(
            () => "books",
            () =>
              new Promise<string>((_resolve, reject) => {
                rejectRequest = reject;
              }),
          );
          return Text({
            children: () =>
              data.loading() ? "loading" : (data.value() ?? "empty"),
          });
        },
        fallback: (error) => Text({ children: (error as Error).message }),
      }),
    );

    expect(document.body.textContent).toBe("loading");
    await Promise.resolve();
    rejectRequest(new Error("books unavailable"));
    await vi.waitFor(async () => {
      await nextTick();
      expect(document.body.textContent).toBe("books unavailable");
    });
  });

  it("renders portals outside the mount target and removes only their range", () => {
    const host = document.createElement("main");
    const target = document.createElement("aside");
    target.append("before");
    document.body.append(host, target);

    dispose = mount(host, () =>
      Div({
        children: ["source", Portal({ target, children: () => "portal" })],
      }),
    );

    expect(host.textContent).toBe("source");
    expect(target.textContent).toBe("beforeportal");
    dispose();
    dispose = undefined;
    expect(target.textContent).toBe("before");
  });

  it("preserves context and lifecycle ownership across a portal", () => {
    const host = document.createElement("main");
    const target = document.createElement("aside");
    const message = createContext("missing");
    const mounted = vi.fn(() => {
      expect(target.textContent).toBe("provided");
    });
    const cleaned = vi.fn();
    document.body.append(host, target);

    dispose = mount(host, () =>
      provide(message, "provided", () =>
        Portal({
          target,
          children: () => {
            onMount(mounted);
            onCleanup(cleaned);
            return Span({ children: useContext(message) });
          },
        }),
      ),
    );

    expect(target.textContent).toBe("provided");
    expect(mounted).toHaveBeenCalledOnce();
    dispose();
    dispose = undefined;
    expect(cleaned).toHaveBeenCalledOnce();
    expect(target.textContent).toBe("");
  });

  it("contains reactive errors thrown inside a portal", async () => {
    const host = document.createElement("main");
    const target = document.createElement("aside");
    const explode = signal(false);
    document.body.append(host, target);

    dispose = mount(host, () =>
      ErrorBoundary({
        children: () =>
          Portal({
            target,
            children: () =>
              Text({
                children: () => {
                  if (explode()) throw new Error("portal failed");
                  return "portalled";
                },
              }),
          }),
        fallback: (error) => Text({ children: (error as Error).message }),
      }),
    );

    expect(target.textContent).toBe("portalled");
    explode.set(true);
    await nextTick();
    expect(target.textContent).toBe("");
    expect(host.textContent).toBe("portal failed");
  });

  it("reorders a thousand keyed nodes without replacing their identity", async () => {
    const items = signal(
      Array.from({ length: 1_000 }, (_, id) => ({ id, label: `item-${id}` })),
    );

    dispose = mount(document.body, () =>
      Div({
        children: For(
          items,
          (item) =>
            Span({ "data-id": () => item().id, children: () => item().label }),
          { key: (item) => item.id },
        ),
      }),
    );

    const original = [...document.querySelectorAll("[data-id]")];
    items.set([...items.peek()].reverse());
    await nextTick();
    const reversed = [...document.querySelectorAll("[data-id]")];

    expect(reversed).toHaveLength(1_000);
    expect(reversed[0]).toBe(original[999]);
    expect(reversed[999]).toBe(original[0]);
  });
});

describe("components", () => {
  it("preserves repeated form values", () => {
    const submit = vi.fn();
    let form!: HTMLFormElement;

    dispose = mount(document.body, () => {
      form = ManagedForm({
        fields: [
          TextInput({ name: "tag", value: "one", label: "First" }),
          TextInput({ name: "tag", value: "two", label: "Second" }),
        ],
        children: Btn({ type: "submit", children: "Save" }),
        onSubmit: submit,
      });
      return form;
    });

    form.dispatchEvent(
      new SubmitEvent("submit", { bubbles: true, cancelable: true }),
    );
    expect(submit).toHaveBeenCalledTimes(1);
    expect(submit.mock.calls[0]?.[1]).toEqual({ tag: ["one", "two"] });
  });
});
