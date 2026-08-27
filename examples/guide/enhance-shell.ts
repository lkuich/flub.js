import { onCleanup } from "flub.js";

import { listen } from "./client-utils.js";

type Theme = "night" | "paper";

function own(cleanup: () => void): void {
  onCleanup(cleanup);
}

function themeEnhancement(): void {
  const buttons = [
    ...document.querySelectorAll<HTMLButtonElement>("[data-guide-theme]"),
  ];
  let theme: Theme =
    localStorage.getItem("flub-guide-theme") === "night" ? "night" : "paper";

  const apply = () => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("flub-guide-theme", theme);
    for (const button of buttons) {
      button.textContent = theme === "paper" ? "◐" : "◑";
      button.setAttribute(
        "aria-label",
        `Switch to ${theme === "paper" ? "night" : "paper"} theme`,
      );
    }
    for (const heading of document.querySelectorAll(
      "[data-guide-theme-heading]",
    )) {
      heading.textContent = `Theme: ${theme}`;
    }
  };

  apply();
  for (const button of buttons) {
    own(
      listen(button, "click", () => {
        theme = theme === "paper" ? "night" : "paper";
        apply();
      }),
    );
  }
}

function searchEnhancement(): void {
  const panel = document.querySelector<HTMLElement>(
    "[data-guide-search-panel]",
  );
  const input = panel?.querySelector<HTMLInputElement>(
    "[data-guide-search-input]",
  );
  if (!panel || !input) return;

  const results = [
    ...panel.querySelectorAll<HTMLElement>("[data-guide-search-result]"),
  ];
  const resultList = panel.querySelector<HTMLElement>(".search-results");
  const empty = panel.querySelector<HTMLElement>("[data-guide-search-empty]");
  let previousFocus: HTMLElement | null = null;

  const close = () => {
    panel.hidden = true;
    document.body.style.overflow = "";
    input.value = "";
    for (const result of results) resultList?.append(result);
    if (empty) empty.hidden = true;
    previousFocus?.focus();
  };
  const open = () => {
    previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    panel.hidden = false;
    document.body.style.overflow = "hidden";
    input.focus();
  };
  const filter = () => {
    const query = input.value.trim().toLowerCase();
    let visible = 0;
    for (const result of results) {
      const matches = (result.dataset.guideSearchResult ?? "").includes(query);
      result.remove();
      if (matches) {
        resultList?.append(result);
        visible += 1;
      }
    }
    if (empty) empty.hidden = visible > 0;
  };

  for (const trigger of document.querySelectorAll("[data-guide-search]")) {
    own(listen(trigger, "click", open));
  }
  for (const result of results) own(listen(result, "click", close));
  own(listen(input, "input", filter));
  own(
    listen(panel, "click", (event) => {
      if (event.target === panel) close();
    }),
  );
  own(
    listen(window, "keydown", (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        open();
      } else if (event.key === "Escape" && !panel.hidden) close();
    }),
  );
}

function mobileNavigationEnhancement(): void {
  const panel = document.querySelector<HTMLElement>("[data-guide-mobile-nav]");
  const openButton = document.querySelector<HTMLElement>("[data-guide-menu]");
  const closeButton = panel?.querySelector<HTMLElement>(
    "[data-guide-mobile-close]",
  );
  if (!panel || !openButton || !closeButton) return;

  const close = () => {
    panel.hidden = true;
    document.body.style.overflow = "";
    openButton.focus();
  };
  const open = () => {
    panel.hidden = false;
    document.body.style.overflow = "hidden";
    closeButton.focus();
  };

  own(listen(openButton, "click", open));
  own(listen(closeButton, "click", close));
  own(
    listen(panel, "click", (event) => {
      if (event.target === panel) close();
    }),
  );
  for (const link of panel.querySelectorAll("a[href^='#']")) {
    own(listen(link, "click", close));
  }
}

function railEnhancement(): void {
  const sync = () => {
    const active = location.hash.slice(1) || "start";
    for (const link of document.querySelectorAll<HTMLElement>(
      "[data-guide-rail-link]",
    )) {
      link.classList.toggle("is-active", link.dataset.guideRailLink === active);
    }
  };
  sync();
  own(listen(window, "hashchange", sync));
}

export function wireCopyButtons(root: ParentNode): () => void {
  const cleanups: Array<() => void> = [];
  for (const button of root.querySelectorAll<HTMLButtonElement>(
    "[data-guide-copy]",
  )) {
    const block = button.closest(".code-block, .install-strip");
    const source = block?.querySelector("code")?.textContent ?? "";
    const original = button.textContent ?? "Copy";
    let timer: number | undefined;
    cleanups.push(
      listen(button, "click", async () => {
        await navigator.clipboard?.writeText(source);
        button.textContent = "copied ✓";
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          button.textContent = original;
        }, 1_400);
      }),
      () => window.clearTimeout(timer),
    );
  }
  return () =>
    cleanups
      .splice(0)
      .reverse()
      .forEach((cleanup) => cleanup());
}

export function enhanceShell(): void {
  themeEnhancement();
  searchEnhancement();
  mobileNavigationEnhancement();
  railEnhancement();
  own(wireCopyButtons(document));
}
