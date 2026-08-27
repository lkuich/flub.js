import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

import { chromium } from "playwright";
import { createServer } from "vite";

const budgets = JSON.parse(
  await readFile(
    new globalThis.URL("./performance-budgets.json", import.meta.url),
    "utf8",
  ),
);
const server = await createServer({
  logLevel: "silent",
  server: { host: "127.0.0.1", port: 0 },
});
let browser;

function verifyBudget(result, name, budgetName) {
  const actual = result.timings[name];
  const budget = budgets[budgetName];
  assert.ok(
    actual <= budget,
    `${name} took ${actual.toFixed(1)}ms; budget is ${budget}ms.`,
  );
}

try {
  await server.listen();
  const origin = server.resolvedUrls?.local[0];
  assert.ok(origin, "Vite did not expose a conformance URL.");

  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error));
  await page.goto(new globalThis.URL("tests/conformance.html", origin).href, {
    waitUntil: "domcontentloaded",
  });
  await page.evaluate(() => import("/src/index.ts"));

  const cdp = await page.context().newCDPSession(page);
  await page.requestGC();
  const before = await cdp.send("Memory.getDOMCounters");

  const result = await page.evaluate(async () => {
    const flub = await import("/src/index.ts");
    const owners = await import("/src/owner.ts");
    const {
      Button,
      Div,
      ErrorBoundary,
      For,
      Portal,
      Show,
      Span,
      Text,
      createContext,
      createRoot,
      effect,
      mount,
      nextTick,
      onCleanup,
      onMount,
      provide,
      resource,
      signal,
      useContext,
    } = flub;
    const document = globalThis.document;
    const performance = globalThis.performance;
    const weakRefs = [];
    const timings = {};

    const invariant = (condition, message) => {
      if (!condition) throw new Error(message);
    };
    const measure = async (name, callback) => {
      const started = performance.now();
      const details = await callback();
      timings[name] = performance.now() - started;
      return details;
    };

    const mountDispose = await measure("mountDispose", async () => {
      const iterations = 10_000;
      const host = document.createElement("div");
      const source = signal(0);
      let effectRuns = 0;
      let cleanups = 0;
      let clicks = 0;
      let heldButton;

      for (let index = 0; index < iterations; index += 1) {
        let button;
        const dispose = mount(host, () => {
          effect(() => {
            source();
            effectRuns += 1;
          });
          onCleanup(() => {
            cleanups += 1;
          });
          button = Button({
            children: String(index),
            onClick: () => {
              clicks += 1;
            },
          });
          return button;
        });

        if (index % 250 === 0) weakRefs.push(new WeakRef(button));
        if (index === iterations - 1) heldButton = button;
        dispose();
        invariant(
          host.childNodes.length === 0,
          "mount() left root nodes behind.",
        );
      }

      heldButton.click();
      source.set(1);
      await nextTick();
      invariant(clicks === 0, "A disposed DOM event listener still fired.");
      invariant(
        effectRuns === iterations,
        "A disposed effect remained subscribed to its signal.",
      );
      invariant(
        cleanups === iterations,
        "A root cleanup was skipped or duplicated.",
      );
      return { iterations, effectRuns, cleanups };
    });

    const keyedChurn = await measure("keyedChurn", async () => {
      const itemCount = 2_000;
      const churnCycles = 50;
      const host = document.createElement("div");
      const items = signal(
        Array.from({ length: itemCount }, (_, id) => ({
          id,
          label: `item-${id}-0`,
        })),
      );
      let cleanups = 0;
      const dispose = mount(host, () =>
        Div({
          children: For(
            items,
            (item) => {
              onCleanup(() => {
                cleanups += 1;
              });
              return Span({
                "data-id": () => item().id,
                children: () => item().label,
              });
            },
            { key: (item) => item.id },
          ),
        }),
      );
      const original = new Map(
        [...host.querySelectorAll("[data-id]")].map((node) => [
          Number(node.getAttribute("data-id")),
          node,
        ]),
      );

      for (let cycle = 1; cycle <= churnCycles; cycle += 1) {
        const current = items.peek();
        const reordered =
          cycle % 2 === 0
            ? [...current].reverse()
            : [...current.slice(1), current[0]];
        items.set(
          reordered.map((item) => ({
            id: item.id,
            label: `item-${item.id}-${cycle}`,
          })),
        );
        await nextTick();
      }

      for (const node of host.querySelectorAll("[data-id]")) {
        const id = Number(node.getAttribute("data-id"));
        invariant(
          original.get(id) === node,
          `For() replaced keyed node ${id}.`,
        );
      }
      items.set(items.peek().slice(0, itemCount / 2));
      await nextTick();
      invariant(
        cleanups === itemCount / 2,
        "For() did not clean removed records.",
      );
      for (let id = 0; id < 20; id += 1) {
        const node = original.get(id);
        if (node) weakRefs.push(new WeakRef(node));
      }
      dispose();
      invariant(
        cleanups === itemCount,
        "For() did not clean every record on disposal.",
      );
      invariant(
        host.childNodes.length === 0,
        "A keyed root range remained mounted.",
      );
      return { itemCount, churnCycles, cleanups };
    });

    const boundaryRecovery = await measure("boundaryRecovery", async () => {
      const cycles = 500;
      const host = document.createElement("div");
      const explode = signal(false);
      let reset = () => {};
      let contentCleanups = 0;
      let fallbacks = 0;
      const dispose = mount(host, () =>
        ErrorBoundary({
          children: () => {
            onCleanup(() => {
              contentCleanups += 1;
            });
            return Text({
              children: () => {
                if (explode()) throw new Error("planned boundary failure");
                return "healthy";
              },
            });
          },
          fallback: (_error, retry) => {
            reset = retry;
            fallbacks += 1;
            return Text({ children: "contained" });
          },
        }),
      );

      for (let cycle = 0; cycle < cycles; cycle += 1) {
        explode.set(true);
        await nextTick();
        invariant(
          host.textContent === "contained",
          "Boundary fallback did not render.",
        );
        explode.set(false);
        reset();
        invariant(
          host.textContent === "healthy",
          "Boundary reset did not recover.",
        );
      }

      invariant(fallbacks === cycles, "Boundary fallback count drifted.");
      invariant(
        contentCleanups === cycles,
        "Boundary skipped a failed subtree cleanup.",
      );
      dispose();
      invariant(
        contentCleanups === cycles + 1,
        "Boundary did not clean its final healthy subtree.",
      );
      return { cycles, fallbacks, contentCleanups };
    });

    const resourceChurn = await measure("resourceChurn", async () => {
      const updates = 500;
      const source = signal(0);
      const requests = [];
      let disposeRoot = () => {};
      let data;

      createRoot((dispose) => {
        disposeRoot = dispose;
        data = resource(
          source,
          (value, { signal: abortSignal }) =>
            new Promise((resolve, reject) => {
              const request = { value, signal: abortSignal, resolve };
              requests.push(request);
              abortSignal.addEventListener(
                "abort",
                () =>
                  reject(new globalThis.DOMException("Aborted", "AbortError")),
                { once: true },
              );
            }),
        );
      });
      await Promise.resolve();

      for (let value = 1; value <= updates; value += 1) {
        source.set(value);
        await nextTick();
        await Promise.resolve();
      }

      invariant(
        requests.length === updates + 1,
        "resource() skipped a source value.",
      );
      invariant(
        requests.slice(0, -1).every((request) => request.signal.aborted),
        "resource() left a superseded request active.",
      );
      requests.at(-1).resolve(updates);
      for (let attempt = 0; attempt < 5 && data.loading(); attempt += 1)
        await Promise.resolve();
      invariant(
        data.value() === updates,
        "resource() did not commit the latest value.",
      );
      disposeRoot();
      invariant(
        requests.at(-1).signal.aborted,
        "resource() did not abort on disposal.",
      );
      const requestCount = requests.length;
      source.set(updates + 1);
      await nextTick();
      await Promise.resolve();
      invariant(
        requests.length === requestCount,
        "A disposed resource remained subscribed.",
      );
      return { updates, requests: requestCount };
    });

    const portalChurn = await measure("portalChurn", async () => {
      const cycles = 250;
      const host = document.createElement("div");
      const target = document.createElement("aside");
      const sentinel = document.createTextNode("sentinel");
      target.append(sentinel);
      document.body.append(host, target);
      const visible = signal(true);
      const Message = createContext("missing");
      let cleanups = 0;
      let latestButton;
      const dispose = mount(host, () =>
        provide(Message, "owned", () =>
          Show(visible, () =>
            Portal({
              target,
              children: () => {
                onCleanup(() => {
                  cleanups += 1;
                });
                onMount(() => {
                  invariant(
                    target.textContent === "sentinelowned",
                    "A portal mounted before reaching its target.",
                  );
                });
                latestButton = Button({ children: useContext(Message) });
                return latestButton;
              },
            }),
          ),
        ),
      );

      for (let cycle = 0; cycle < cycles; cycle += 1) {
        if (cycle % 25 === 0) weakRefs.push(new WeakRef(latestButton));
        visible.set(false);
        await nextTick();
        invariant(
          target.textContent === "sentinel",
          "Portal nodes survived disposal.",
        );
        visible.set(true);
        await nextTick();
        invariant(
          target.textContent === "sentinelowned",
          "Portal content or context was lost.",
        );
      }

      invariant(cleanups === cycles, "Portal cleanup count drifted.");
      weakRefs.push(new WeakRef(latestButton));
      dispose();
      invariant(cleanups === cycles + 1, "The active portal was not cleaned.");
      invariant(
        target.childNodes.length === 1,
        "Portal removed unrelated target nodes.",
      );
      invariant(
        target.firstChild === sentinel,
        "Portal replaced its target sentinel.",
      );
      host.remove();
      target.remove();
      latestButton = undefined;
      return { cycles, cleanups };
    });

    const lifecycle = await measure("lifecycle", async () => {
      const host = document.createElement("div");
      let ticks = 0;
      const dispose = mount(host, () => {
        onMount(() => {
          const timer = globalThis.setInterval(() => {
            ticks += 1;
          }, 2);
          return () => globalThis.clearInterval(timer);
        });
        return Text({ children: "timer" });
      });
      await new Promise((resolve) => globalThis.setTimeout(resolve, 20));
      dispose();
      const ticksAfterDispose = ticks;
      await new Promise((resolve) => globalThis.setTimeout(resolve, 20));
      invariant(
        ticks === ticksAfterDispose,
        "An owned timer survived disposal.",
      );

      let rootOwner;
      let disposeRoot = () => {};
      createRoot((disposeOwnedRoot) => {
        disposeRoot = disposeOwnedRoot;
        rootOwner = owners.getOwner();
        effect(() => {});
      });
      disposeRoot();
      invariant(rootOwner.disposed, "Root owner was not marked disposed.");
      invariant(
        rootOwner.children.size === 0,
        "Disposed owner retained child owners.",
      );
      invariant(
        rootOwner.cleanups.length === 0,
        "Disposed owner retained cleanups.",
      );
      invariant(
        rootOwner.mounts.length === 0,
        "Disposed owner retained mount hooks.",
      );
      return { ticks: ticksAfterDispose };
    });

    globalThis.__flubWeakRefs = weakRefs;
    document.body.replaceChildren();
    return {
      timings,
      scenarios: {
        mountDispose,
        keyedChurn,
        boundaryRecovery,
        resourceChurn,
        portalChurn,
        lifecycle,
      },
    };
  });

  await page.requestGC();
  await page.requestGC();
  const after = await cdp.send("Memory.getDOMCounters");
  const liveWeakRefs = await page.evaluate(
    () =>
      globalThis.__flubWeakRefs.filter((reference) => reference.deref()).length,
  );
  const detachedNodes = Math.max(0, after.nodes - before.nodes);
  const eventListenerDelta = Math.max(
    0,
    after.jsEventListeners - before.jsEventListeners,
  );
  const total = Object.values(result.timings).reduce(
    (sum, duration) => sum + duration,
    0,
  );

  verifyBudget(result, "mountDispose", "mountDisposeMs");
  verifyBudget(result, "keyedChurn", "keyedChurnMs");
  verifyBudget(result, "boundaryRecovery", "boundaryRecoveryMs");
  verifyBudget(result, "resourceChurn", "resourceChurnMs");
  verifyBudget(result, "portalChurn", "portalChurnMs");
  assert.ok(
    total <= budgets.totalMs,
    `Total runtime was ${total.toFixed(1)}ms.`,
  );
  assert.ok(
    detachedNodes <= budgets.maxDetachedNodes,
    `${detachedNodes} DOM nodes remained after forced collection.`,
  );
  assert.ok(
    eventListenerDelta <= budgets.maxEventListenerDelta,
    `${eventListenerDelta} DOM event listeners remained after forced collection.`,
  );
  assert.ok(
    liveWeakRefs <= budgets.maxLiveWeakRefs,
    `${liveWeakRefs} sampled detached nodes remained strongly reachable.`,
  );
  assert.deepEqual(pageErrors, []);

  const report = Object.entries(result.timings).map(([scenario, duration]) => ({
    scenario,
    milliseconds: Number(duration.toFixed(1)),
  }));
  report.push({ scenario: "total", milliseconds: Number(total.toFixed(1)) });
  globalThis.console.table(report);
  globalThis.console.log(
    `GC: ${liveWeakRefs} live weak refs, ${detachedNodes} node delta, ${eventListenerDelta} listener delta.`,
  );
} finally {
  await browser?.close();
  await server.close();
}
