import { createShader, isWebGPUSupported } from "shaders/js";
import type { ShaderInstance } from "shaders/js";
import {
  Div,
  Span,
  Text,
  element,
  mount,
  onMount,
  signal,
} from "../../src/index.js";
import { pixelPartyPreset } from "./preset.js";

type ShaderState = "loading" | "ready" | "unavailable";

function PixelParty() {
  let canvas: HTMLCanvasElement | undefined;
  const state = signal<ShaderState>("loading");
  const status = signal("Starting WebGPU");

  onMount(() => {
    if (!canvas) return;

    if (!isWebGPUSupported()) {
      state.set("unavailable");
      status.set("WebGPU is unavailable — showing the static fallback");
      return;
    }

    let disposed = false;
    let shader: ShaderInstance | undefined;

    void createShader(canvas, pixelPartyPreset, {
      toneMapping: "neutral",
      onReady: () => {
        if (disposed) return;
        state.set("ready");
        status.set("Live · 40,000 particles");
      },
      onError: (reason: string) => {
        if (disposed) return;
        state.set("unavailable");
        status.set(`GPU unavailable · ${reason}`);
      },
    })
      .then((instance: ShaderInstance) => {
        if (disposed) {
          instance.destroy();
          return;
        }

        shader = instance;
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
          instance.pause();
          status.set("Paused · reduced motion");
        }
      })
      .catch(() => {
        if (disposed) return;
        state.set("unavailable");
        status.set("The shader could not start — showing the static fallback");
      });

    return () => {
      disposed = true;
      shader?.destroy();
    };
  });

  return element("main", {
    class: () => `pixel-party pixel-party--${state()}`,
    children: [
      element("canvas", {
        class: "pixel-party__canvas",
        ref: (node) => {
          canvas = node;
        },
        "aria-hidden": "true",
      }),
      Div({
        class: "pixel-party__chrome",
        children: [
          element("a", {
            class: "pixel-party__back",
            href: "/examples/guide/",
            children: [Span({ children: "←" }), " flub.js / examples"],
          }),
          Text({
            class: "pixel-party__number",
            children: "01",
          }),
          Div({
            class: "pixel-party__title",
            children: [
              Text({ as: "h1", children: ["Pixel", element("br"), "Party"] }),
              Text({
                class: "pixel-party__credit",
                children: "Shaders preset · rendered with flub.js",
              }),
            ],
          }),
          Div({
            class: "pixel-party__status",
            role: "status",
            "aria-live": "polite",
            children: [Span({ class: "pixel-party__dot" }), status],
          }),
        ],
      }),
    ],
  });
}

const dispose = mount(document.body, PixelParty);
window.addEventListener("pagehide", dispose, { once: true });
