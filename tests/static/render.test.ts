import { describe, expect, it, vi } from "vitest";

import { renderToString } from "@flub/static";
import {
  Div,
  ErrorBoundary,
  For,
  Label,
  Option,
  Portal,
  Select,
  Show,
  Svg,
  effect,
  onCleanup,
  onMount,
  signal,
} from "flub.js";

describe("static rendering", () => {
  it("renders safe deterministic initial markup", () => {
    const name = signal("<Ada>");
    const click = vi.fn();

    const html = renderToString(() =>
      Div({
        class: { ready: true, hidden: false },
        children: [
          Label({ htmlFor: "name", children: () => name() }),
          Div({ hidden: true, onClick: click, children: "Details" }),
        ],
      }),
    );

    expect(html).toContain('class="ready"');
    expect(html).toContain('<label for="name">&lt;Ada&gt;</label>');
    expect(html).toContain("<div hidden>Details</div>");
    expect(html).not.toContain("onclick");
    expect(html).not.toContain("<!--flub");
    expect(click).not.toHaveBeenCalled();
  });

  it("evaluates structural primitives once", () => {
    const visible = signal(true);
    const records = signal([
      { id: 1, label: "Signals" },
      { id: 2, label: "Owners" },
    ]);

    const html = renderToString(() => [
      Show(visible, () => Div({ children: "Visible" })),
      For(
        records,
        (record, index) =>
          Div({ children: () => `${index() + 1}. ${record().label}` }),
        { key: (record) => record.id },
      ),
      ErrorBoundary({
        children: () => {
          throw new Error("failed");
        },
        fallback: (error) => Div({ children: (error as Error).message }),
      }),
    ]);

    expect(html).toBe(
      "<div>Visible</div><div>1. Signals</div><div>2. Owners</div><div>failed</div>",
    );
  });

  it("renders portals inline and preserves SVG namespaces", () => {
    const html = renderToString(() => {
      const target = Div();
      return [
        Portal({ target, children: () => Div({ children: "Inline" }) }),
        Svg("svg", { children: Svg("circle", { cx: 4, cy: 4, r: 4 }) }),
      ];
    });

    expect(html).toContain("<div>Inline</div>");
    expect(html).toContain("<svg><circle");
    expect(html).toContain('cx="4"');
  });

  it("serializes a select's initial value after its options", () => {
    const html = renderToString(() =>
      Select({
        value: "owners",
        children: [
          Option({ value: "signals", children: "Signals" }),
          Option({ value: "owners", children: "Owners" }),
        ],
      }),
    );

    expect(html).toContain('<option value="signals">Signals</option>');
    expect(html).toContain('<option selected value="owners">Owners</option>');
  });

  it("skips browser work and still disposes build-time ownership", () => {
    const mounted = vi.fn();
    const cleaned = vi.fn();
    const reacted = vi.fn();

    renderToString(() => {
      onMount(mounted);
      onCleanup(cleaned);
      effect(reacted);
      return Div({ children: "Static" });
    });

    expect(mounted).not.toHaveBeenCalled();
    expect(reacted).not.toHaveBeenCalled();
    expect(cleaned).toHaveBeenCalledOnce();
  });

  it("rejects duplicate keyed records", () => {
    expect(() =>
      renderToString(() =>
        For(
          () => [{ id: 1 }, { id: 1 }],
          (record) => Div({ children: record().id }),
          { key: (record) => record.id },
        ),
      ),
    ).toThrow(/duplicate key 1/);
  });
});
