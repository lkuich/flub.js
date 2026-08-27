import { onCleanup } from "flub.js";

import { listen, replaceWithMount } from "./client-utils.js";

type Loader = () => Promise<() => Node | Iterable<Node>>;

function visibleDemo(
  selector: string,
  load: Loader,
  disposers: Set<() => void>,
): void {
  const target = document.querySelector(selector);
  if (!target) return;
  let started = false;

  const activate = async () => {
    if (started || !target.isConnected) return;
    started = true;
    observer.disconnect();
    const component = await load();
    if (!target.isConnected) return;
    disposers.add(replaceWithMount(target, component));
  };
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) void activate();
    },
    { rootMargin: "320px" },
  );
  observer.observe(target);
  onCleanup(() => observer.disconnect());
}

function portalDemo(): void {
  const trigger = document.querySelector<HTMLButtonElement>(
    "[data-guide-portal-open]",
  );
  if (!trigger) return;

  onCleanup(
    listen(trigger, "click", () => {
      const scrim = document.createElement("div");
      scrim.className = "portal-scrim";
      const card = document.createElement("article");
      card.className = "portal-card";
      card.setAttribute("role", "dialog");
      card.setAttribute("aria-modal", "true");
      card.setAttribute("aria-labelledby", "portal-title");
      const flag = document.createElement("span");
      flag.className = "portal-card__flag";
      flag.textContent = "PHYSICALLY: <body>";
      const heading = document.createElement("h2");
      heading.id = "portal-title";
      heading.textContent = "Rendered elsewhere. Owned here.";
      const copy = document.createElement("p");
      copy.textContent =
        "This dialog is under document.body and still reads Theme from its logical owner.";
      const value = document.createElement("code");
      value.textContent = `useContext(Theme) → “${document.documentElement.dataset.theme ?? "paper"}”`;
      const closeButton = document.createElement("button");
      closeButton.className = "button button--acid";
      closeButton.type = "button";
      closeButton.textContent = "Close portal";
      card.append(flag, heading, copy, value, closeButton);
      scrim.append(card);
      document.body.append(scrim);

      const close = () => {
        scrim.remove();
        trigger.focus();
      };
      closeButton.addEventListener("click", close, { once: true });
      scrim.addEventListener("click", (event) => {
        if (event.target === scrim) close();
      });
      closeButton.focus();
    }),
  );
}

function workbenchDemo(): void {
  const form = document.querySelector<HTMLFormElement>(
    "[data-guide-workbench-form]",
  );
  const status = document.querySelector<HTMLElement>(
    "[data-guide-workbench-status]",
  );
  if (form && status) {
    onCleanup(
      listen(form, "submit", (event) => {
        event.preventDefault();
        const values = new FormData(form);
        const name = String(values.get("name") ?? "Anonymous");
        const role = String(values.get("role") ?? "member");
        status.textContent = `${name} saved as ${role}.`;
      }),
    );
  }

  const dialog = document.querySelector<HTMLDialogElement>(".workbench-dialog");
  const open = document.querySelector<HTMLElement>("[data-guide-dialog-open]");
  const close = document.querySelector<HTMLElement>(
    "[data-guide-dialog-close]",
  );
  if (!dialog || !open || !close) return;
  onCleanup(listen(open, "click", () => dialog.showModal()));
  onCleanup(listen(close, "click", () => dialog.close()));
}

function counterDemo(): void {
  const root = document.querySelector(".counter-demo");
  const output = root?.querySelector("output");
  if (!root || !output) return;
  let count = Number(output.textContent ?? 0);
  const update = (next: number) => {
    count = next;
    output.textContent = String(count);
  };

  const decrease = root.querySelector<HTMLElement>(
    '[aria-label="Decrease count"]',
  );
  const increase = root.querySelector<HTMLElement>(
    '[aria-label="Increase count"]',
  );
  const reset = [...root.querySelectorAll<HTMLElement>("button")].find(
    (button) => button.textContent?.trim() === "reset",
  );
  if (decrease) onCleanup(listen(decrease, "click", () => update(count - 1)));
  if (increase) onCleanup(listen(increase, "click", () => update(count + 1)));
  if (reset) onCleanup(listen(reset, "click", () => update(0)));
}

function elementReference(): void {
  const input = document.querySelector<HTMLInputElement>(
    "[data-guide-element-filter]",
  );
  const count = document.querySelector("[data-guide-element-count]");
  const groups = [...document.querySelectorAll<HTMLElement>(".element-tags")];
  if (!input || !count || groups.length === 0) return;
  const entries = groups.map((group) => ({
    group,
    elements: [...group.querySelectorAll("code")],
  }));
  const total = entries.reduce((sum, entry) => sum + entry.elements.length, 0);

  const filter = () => {
    const query = input.value.trim().toLowerCase();
    let visible = 0;
    for (const entry of entries) {
      const matches = entry.elements.filter((element) =>
        element.textContent?.toLowerCase().includes(query),
      );
      visible += matches.length;
      entry.group.replaceChildren(...matches);
    }
    count.textContent = `${visible} / ${total}`;
  };

  onCleanup(listen(input, "input", filter));
  onCleanup(() => {
    for (const entry of entries) entry.group.replaceChildren(...entry.elements);
  });
}

export function enhanceDemos(): void {
  const disposers = new Set<() => void>();
  counterDemo();
  elementReference();
  visibleDemo(
    ".list-lab",
    async () => (await import("./sections/control-flow.js")).KeyedListDemo,
    disposers,
  );
  visibleDemo(
    ".resource-lab",
    async () => (await import("./sections/async.js")).ResourceDemo,
    disposers,
  );
  visibleDemo(
    ".boundary-mini",
    async () => (await import("./sections/async.js")).BoundaryDemo,
    disposers,
  );
  portalDemo();
  workbenchDemo();
  onCleanup(() => {
    for (const dispose of disposers) dispose();
    disposers.clear();
  });
}
