import { describe, expect, it, vi } from "vitest";

import { createContext, provide, useContext } from "../../src/context.js";
import {
  createRoot,
  onCleanup,
  setUnhandledErrorHandler,
} from "../../src/owner.js";
import { resource } from "../../src/resource.js";
import {
  batch,
  computed,
  effect,
  nextTick,
  signal,
  untrack,
  type Signal,
} from "../../src/reactive.js";

describe("signals", () => {
  it("runs effects immediately and batches subsequent updates", async () => {
    const count = signal(0);
    const values: number[] = [];

    const dispose = effect(() => values.push(count()));
    count.set(1);
    count.set(2);

    expect(values).toEqual([0]);
    await nextTick();
    expect(values).toEqual([0, 2]);

    dispose();
    count.set(3);
    await nextTick();
    expect(values).toEqual([0, 2]);
  });

  it("supports explicit batches and functional updates", async () => {
    const count = signal(1);
    const effectSpy = vi.fn(() => count());
    effect(effectSpy);

    batch(() => {
      count.update((value) => value + 1);
      count.update((value) => value * 4);
    });

    await nextTick();
    expect(count()).toBe(8);
    expect(effectSpy).toHaveBeenCalledTimes(2);
  });

  it("removes dependencies that are no longer read", async () => {
    const enabled = signal(true);
    const first = signal("first");
    const second = signal("second");
    const values: string[] = [];

    effect(() => values.push(enabled() ? first() : second()));
    enabled.set(false);
    await nextTick();
    first.set("ignored");
    await nextTick();
    second.set("used");
    await nextTick();

    expect(values).toEqual(["first", "second", "used"]);
  });

  it("does not track reads wrapped in untrack", async () => {
    const tracked = signal(1);
    const ignored = signal(2);
    const effectSpy = vi.fn(() => tracked() + untrack(ignored));
    effect(effectSpy);

    ignored.set(3);
    await nextTick();
    expect(effectSpy).toHaveBeenCalledTimes(1);

    tracked.set(2);
    await nextTick();
    expect(effectSpy).toHaveBeenCalledTimes(2);
  });
});

describe("computed values", () => {
  it("are lazy, cached, and notify downstream effects once", async () => {
    const source = signal(2);
    const calculate = vi.fn(() => source() * 2);
    const doubled = computed(calculate);

    expect(calculate).not.toHaveBeenCalled();
    expect(doubled()).toBe(4);
    expect(doubled()).toBe(4);
    expect(calculate).toHaveBeenCalledTimes(1);

    const values: number[] = [];
    effect(() => values.push(doubled()));
    source.set(3);
    source.set(4);
    await nextTick();

    expect(values).toEqual([4, 8]);
    expect(calculate).toHaveBeenCalledTimes(2);
  });

  it("handles a diamond dependency graph without duplicate effects", async () => {
    const source = signal(1);
    const left = computed(() => source() + 1);
    const right = computed(() => source() + 2);
    const total = computed(() => left() + right());
    const values: number[] = [];

    effect(() => values.push(total()));
    source.set(2);
    await nextTick();

    expect(values).toEqual([5, 7]);
  });
});

describe("ownership", () => {
  it("runs effect cleanup before reruns and on root disposal", async () => {
    const source = signal(0);
    const cleanups: number[] = [];
    let dispose: () => void = () => {};

    createRoot((rootDispose) => {
      dispose = rootDispose;
      effect(() => {
        const value = source();
        onCleanup(() => cleanups.push(value));
      });
    });

    source.set(1);
    await nextTick();
    expect(cleanups).toEqual([0]);

    dispose();
    expect(cleanups).toEqual([0, 1]);
  });

  it("runs every cleanup even when one throws", () => {
    const cleanup = vi.fn();
    let dispose: () => void = () => {};

    createRoot((rootDispose) => {
      dispose = rootDispose;
      onCleanup(cleanup);
      onCleanup(() => {
        throw new Error("cleanup failed");
      });
    });

    expect(dispose).toThrow("cleanup failed");
    expect(cleanup).toHaveBeenCalledOnce();
  });

  it("reports uncontained scheduled errors through the configured handler", async () => {
    const source = signal(false);
    const failure = new Error("effect failed");
    const handler = vi.fn();
    const restore = setUnhandledErrorHandler(handler);
    const dispose = effect(() => {
      if (source()) throw failure;
    });

    source.set(true);
    await nextTick();

    expect(handler).toHaveBeenCalledOnce();
    expect(handler).toHaveBeenCalledWith(failure);
    dispose();
    restore();
  });
});

describe("context", () => {
  it("reads the nearest provider and falls back to the default", () => {
    const language = createContext("en");
    const values: string[] = [];

    createRoot(() => {
      values.push(useContext(language));
      provide(language, "fr", () => {
        values.push(useContext(language));
        provide(language, "de", () => values.push(useContext(language)));
        values.push(useContext(language));
      });
      values.push(useContext(language));
    });

    expect(values).toEqual(["en", "fr", "de", "fr", "en"]);
  });

  it("inherits reactive values and disposes provider-owned work", async () => {
    const countContext = createContext<Signal<number>>();
    const count = signal(1);
    const values: number[] = [];
    const cleaned = vi.fn();
    let dispose: () => void = () => {};

    createRoot((rootDispose) => {
      dispose = rootDispose;
      provide(countContext, count, () => {
        onCleanup(cleaned);
        effect(() => values.push(useContext(countContext)?.() ?? -1));
      });
    });

    count.set(2);
    await nextTick();
    expect(values).toEqual([1, 2]);
    dispose();
    expect(cleaned).toHaveBeenCalledOnce();
  });

  it("rejects context reads outside an owner", () => {
    const context = createContext("default");
    expect(() => useContext(context)).toThrow(/inside mount/);
  });
});

describe("resources", () => {
  it("aborts superseded requests and ignores stale responses", async () => {
    const query = signal("first");
    const requests: Array<{
      source: string;
      signal: AbortSignal;
      resolve: (value: string) => void;
    }> = [];
    const data = resource(
      query,
      (source, { signal: abortSignal }) =>
        new Promise<string>((resolve) => {
          requests.push({ source, signal: abortSignal, resolve });
        }),
    );

    await Promise.resolve();
    expect(requests[0]?.source).toBe("first");
    expect(data.loading()).toBe(true);

    query.set("second");
    await nextTick();
    await Promise.resolve();

    expect(requests[0]?.signal.aborted).toBe(true);
    expect(requests[1]?.source).toBe("second");

    requests[0]?.resolve("stale");
    requests[1]?.resolve("fresh");
    await Promise.resolve();
    await Promise.resolve();

    expect(data.value()).toBe("fresh");
    expect(data.loading()).toBe(false);
    data.dispose();
  });

  it("exposes failures and throws them when the value is consumed", async () => {
    const failure = new Error("network failed");
    const data = resource(
      () => "request",
      () => Promise.reject(failure),
      { initialValue: "cached" },
    );

    expect(data.value()).toBe("cached");
    await vi.waitFor(() => expect(data.loading()).toBe(false));
    expect(data.error()).toBe(failure);
    expect(data.value).toThrow(failure);

    data.mutate("recovered");
    expect(data.error()).toBeUndefined();
    expect(data.value()).toBe("recovered");
    data.dispose();
  });

  it("can refetch the same source and aborts on disposal", async () => {
    const signals: AbortSignal[] = [];
    const data = resource(
      () => "stable",
      (_source, { signal: abortSignal }) =>
        new Promise<string>(() => signals.push(abortSignal)),
    );

    await Promise.resolve();
    data.refetch();
    await nextTick();
    await Promise.resolve();

    expect(signals).toHaveLength(2);
    expect(signals[0]?.aborted).toBe(true);
    data.dispose();
    expect(signals[1]?.aborted).toBe(true);
    expect(data.loading()).toBe(false);
  });

  it("survives rapid source churn and commits only the last request", async () => {
    const source = signal(0);
    const requests: Array<{
      signal: AbortSignal;
      resolve: (value: number) => void;
    }> = [];
    const data = resource(
      source,
      (_value, { signal: abortSignal }) =>
        new Promise<number>((resolve) => {
          requests.push({ signal: abortSignal, resolve });
        }),
    );

    await Promise.resolve();
    for (let value = 1; value <= 100; value += 1) {
      source.set(value);
      await nextTick();
      await Promise.resolve();
    }

    expect(requests).toHaveLength(101);
    expect(requests.slice(0, -1).every(({ signal }) => signal.aborted)).toBe(
      true,
    );
    requests.at(-1)?.resolve(100);
    await vi.waitFor(() => expect(data.value()).toBe(100));
    data.dispose();
  });
});
