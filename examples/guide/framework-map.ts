import { Div, Text, element } from "flub.js";

interface FrameworkPoint {
  readonly name: string;
  readonly href: string;
  readonly x: number;
  readonly y: number;
}

const peers: readonly FrameworkPoint[] = [
  { name: "Astro", href: "https://astro.build/", x: 12, y: 16 },
  { name: "Qwik City", href: "https://qwik.dev/docs/qwikcity/", x: 28, y: 31 },
  { name: "SvelteKit", href: "https://svelte.dev/docs/kit", x: 41, y: 17 },
  { name: "Next.js", href: "https://nextjs.org/", x: 78, y: 17 },
  { name: "Alpine", href: "https://alpinejs.dev/", x: 36, y: 76 },
  { name: "Lit", href: "https://lit.dev/", x: 39, y: 62 },
  { name: "Preact", href: "https://preactjs.com/", x: 61, y: 76 },
  { name: "React", href: "https://react.dev/", x: 80, y: 62 },
];

export function FrameworkMap() {
  return element("figure", {
    class: "framework-map",
    children: [
      Div({
        class: "framework-map__heading",
        children: [
          Div({
            children: [
              Text({ class: "overline", children: "Landscape / 2026" }),
              element("h3", {
                id: "framework-map-title",
                children: "Small primitive or broad platform?",
              }),
            ],
          }),
          Text({
            children:
              "flub stays close to the DOM and deliberately owns less of the application stack.",
          }),
        ],
      }),
      Div({
        class: "framework-map__stage",
        children: [
          Text({
            class: "framework-map__axis framework-map__axis--y",
            children: "UI primitive → site / app platform",
          }),
          Div({
            class: "framework-map__plot",
            role: "group",
            "aria-labelledby": "framework-map-title",
            "aria-describedby": "framework-map-note",
            children: [
              Div({
                class: "framework-map__quadrants",
                "aria-hidden": "true",
                children: [
                  Quadrant("Static + compiled platforms", "01"),
                  Quadrant("Full application platforms", "02"),
                  Quadrant("DOM primitives", "03"),
                  Quadrant("UI runtimes", "04"),
                ],
              }),
              FrameworkMarker(),
              peers.map(FrameworkMarker),
            ],
          }),
          Text({
            class: "framework-map__axis framework-map__axis--x",
            children: "Direct DOM ← runtime abstraction → virtual DOM",
          }),
        ],
      }),
      element("figcaption", {
        id: "framework-map-note",
        children:
          "A representative architecture map, not a bundle benchmark. Placement reflects each project’s default model; configuration and application code can move the result.",
      }),
    ],
  });
}

function Quadrant(label: string, number: string) {
  return Div({
    class: "framework-map__quadrant",
    children: [
      element("small", { children: number }),
      Text({ children: label }),
    ],
  });
}

function FrameworkMarker(point?: FrameworkPoint) {
  const current = point === undefined;
  return element(current ? "span" : "a", {
    class: `framework-map__point${current ? " is-flub" : ""}`,
    href: point?.href,
    target: current ? undefined : "_blank",
    rel: current ? undefined : "noreferrer",
    style: {
      "--map-x": `${point?.x ?? 12}%`,
      "--map-y": `${point?.y ?? 78}%`,
    },
    children: current ? "flub.js" : point.name,
  });
}
