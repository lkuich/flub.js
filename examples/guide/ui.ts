import {
  Btn,
  Div,
  Span,
  Text,
  element,
  onCleanup,
  onMount,
  signal,
} from "flub.js";
import type { Child } from "flub.js";
import { highlightCode } from "./syntax.js";

export interface CloseProps {
  readonly close: () => void;
}

interface OverlayLifecycleOptions extends CloseProps {
  readonly initialFocus: () => HTMLElement | undefined;
  readonly lockScroll?: boolean;
}

interface SectionProps {
  readonly id: string;
  readonly number: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly intro: string;
  readonly children: Child;
  readonly tone?: "acid" | "grid" | "ink" | "plain";
}

interface CodeBlockProps {
  readonly label: string;
  readonly code: string;
  readonly dark?: boolean;
}

// The drawer and dialogs share focus, Escape, scroll, and cleanup behavior.
export function onOverlayMount({
  close,
  initialFocus,
  lockScroll = true,
}: OverlayLifecycleOptions): void {
  onMount(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };

    if (lockScroll) document.body.style.overflow = "hidden";
    initialFocus()?.focus();
    window.addEventListener("keydown", onKeyDown);

    return () => {
      if (lockScroll) document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus();
      }
    };
  });
}

export function createCopyState(text: string) {
  const copied = signal(false);
  let resetTimer: number | undefined;
  onCleanup(() => globalThis.clearTimeout(resetTimer));

  const copy = async (): Promise<void> => {
    await navigator.clipboard?.writeText(text);
    copied.set(true);
    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => copied.set(false), 1_400);
  };

  return { copied, copy };
}

export function LogoMark() {
  return Span({
    class: "logo-mark",
    "aria-hidden": "true",
    children: [Span({ children: "f" }), Span({ children: "/" })],
  });
}

export function Section({
  id,
  number,
  eyebrow,
  title,
  intro,
  children,
  tone = "plain",
}: SectionProps) {
  return element("section", {
    id,
    class: `doc-section doc-section--${tone}`,
    children: [
      Div({
        class: "section-heading",
        children: [
          Div({
            class: "section-index",
            children: [
              Span({ children: number }),
              element("i", { "aria-hidden": "true" }),
            ],
          }),
          Div({
            children: [
              Text({ class: "overline", children: eyebrow }),
              Text({ as: "h2", children: title }),
              Text({ class: "section-intro", children: intro }),
            ],
          }),
        ],
      }),
      children,
    ],
  });
}

export function CodeBlock({ label, code, dark = false }: CodeBlockProps) {
  const { copied, copy } = createCopyState(code);
  return Div({
    class: `code-block${dark ? " code-block--dark" : ""}`,
    children: [
      Div({
        class: "code-block__bar",
        children: [
          Span({ children: label }),
          Btn({
            "data-guide-copy": true,
            onClick: copy,
            children: () => (copied() ? "copied ✓" : "copy"),
          }),
        ],
      }),
      element("pre", {
        children: element("code", { children: highlightCode(code) }),
      }),
    ],
  });
}

export function Callout(label: string, text: string) {
  return element("aside", {
    class: "callout",
    children: [Span({ children: label }), Text({ children: text })],
  });
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
