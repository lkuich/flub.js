import { Div, Text, element } from "flub.js";
import { snippets } from "../snippets.js";
import { Callout, CodeBlock, Section } from "../ui.js";

export function AgentsSection() {
  return Section({
    id: "agents",
    number: "09",
    eyebrow: "Local context",
    title: "Small enough to understand whole.",
    intro:
      "flub ships its docs and TypeScript source so coding agents can inspect the installed runtime instead of guessing.",
    tone: "grid",
    children: Div({
      class: "split-grid",
      children: [
        Div({
          class: "prose-stack",
          children: [
            Text({
              children:
                "Start with the agent index. It routes the task, then lists every runtime file in dependency order.",
            }),
            Div({
              class: "concept-grid",
              children: [
                ContextLink("llms.txt", "/llms.txt", "Discovery and links."),
                ContextLink(
                  "llms-full.txt",
                  "/llms-full.txt",
                  "Docs and exact TypeScript source.",
                ),
                ContextLink(
                  "npm package",
                  "https://www.npmjs.com/package/flub.js",
                  "Version-matched docs and source.",
                ),
              ],
            }),
            Callout(
              "Source of truth",
              "When a summary and the implementation disagree, read the installed TypeScript runtime.",
            ),
          ],
        }),
        CodeBlock({ label: "AGENTS.md", code: snippets.agentContext }),
      ],
    }),
  });
}

function ContextLink(label: string, href: string, description: string) {
  return Div({
    class: "concept-card",
    children: [
      element("a", { href, children: element("code", { children: label }) }),
      Text({ children: description }),
    ],
  });
}
