import { mkdir, readFile, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";

const sourceDirectory = new URL("../docs/agent/", import.meta.url);
const publicDirectory = new URL("../public/agent/", import.meta.url);
const publicRoot = new URL("../public/", import.meta.url);
const checkOnly = process.argv.includes("--check");

const documents = [
  ["README.md", "Agent context and source reading order"],
  ["mental-model.md", "Runtime mental model"],
  ["recipes.md", "Common application recipes"],
  ["components.md", "Elements and component catalog"],
  ["static-rendering.md", "Opt-in static rendering"],
  ["testing.md", "Testing and debugging"],
  ["react-to-flub.md", "React-to-flub translation"],
  ["project-AGENTS.md", "Reusable project instructions"],
];

const runtimeSources = [
  "src/owner.ts",
  "src/context.ts",
  "src/reactive.ts",
  "src/resource.ts",
  "src/platform.ts",
  "src/dom.ts",
  "src/control-flow.ts",
  "src/elements.ts",
  "src/components/collections.ts",
  "src/components/disclosure.ts",
  "src/components/fields.ts",
  "src/components/forms.ts",
  "src/components/layout.ts",
  "src/components/typography.ts",
  "src/components.ts",
  "src/core.ts",
  "src/index.ts",
  "src/static-adapter.ts",
  "packages/static/src/render.ts",
  "packages/static/src/vite.ts",
  "packages/static/src/index.ts",
];

const generatedNotice =
  "<!-- Generated from docs/agent by npm run agent:docs. Do not edit directly. -->\n\n";

async function expectOrWrite(url, content) {
  if (!checkOnly) {
    await mkdir(new URL(".", url), { recursive: true });
    await writeFile(url, content);
    return;
  }

  let actual;
  try {
    actual = await readFile(url, "utf8");
  } catch {
    throw new Error(`Missing generated agent document: ${url.pathname}`);
  }
  if (actual !== content)
    throw new Error(
      `Stale generated agent document: ${url.pathname}. Run npm run agent:docs.`,
    );
}

const loaded = await Promise.all(
  documents.map(async ([file, description]) => ({
    file,
    description,
    content: await readFile(new URL(file, sourceDirectory), "utf8"),
  })),
);
const loadedSources = await Promise.all(
  runtimeSources.map(async (file) => ({
    file,
    content: await readFile(new URL(`../${file}`, import.meta.url), "utf8"),
  })),
);

const llmsIndex = `# flub.js

> A tiny TypeScript-first, fine-grained DOM framework with no virtual DOM. The
> complete runtime source is published so coding agents can inspect the exact
> installed implementation.

## Agent documentation

${loaded
  .map(
    ({ file, description }) =>
      `- [${description}](https://flub.lkuich.com/agent/${file}): ${description}.`,
  )
  .join("\n")}
- [Complete agent context](https://flub.lkuich.com/llms-full.txt): All agent documents in one file.
- [Exact TypeScript source](https://github.com/lkuich/flub.js/tree/master/src): The runtime implementation shipped in the package and embedded in the complete context.
- [Source repository](https://github.com/lkuich/flub.js): Runtime source, tests, and examples.
`;

const fullContext = loaded
  .map(
    ({ file, content }) =>
      `\n\n---\n\nSource: docs/agent/${file}\n\n${content.trim()}\n`,
  )
  .join("");
const fullSource = loadedSources
  .map(
    ({ file, content }) =>
      `\n\n---\n\nSource: ${file}\n\n\`\`\`ts\n${content.trim()}\n\`\`\`\n`,
  )
  .join("");

for (const { file, content } of loaded) {
  await expectOrWrite(
    new URL(file, publicDirectory),
    generatedNotice + content,
  );
}
await expectOrWrite(new URL("llms.txt", publicRoot), llmsIndex);
await expectOrWrite(
  new URL("llms-full.txt", publicRoot),
  `# flub.js complete agent context${fullContext}\n\n# Exact TypeScript source${fullSource}`,
);

console.log(
  checkOnly
    ? `Verified ${documents.length + 2} agent documents.`
    : `Generated ${documents.length + 2} agent documents in ${basename(join(publicRoot.pathname, "agent"))}/.`,
);
