import { readdir, readFile } from "node:fs/promises";

const caseDirectory = new URL("./cases/", import.meta.url);
const expectedIds = new Set([
  "reactive-counter",
  "keyed-todos",
  "owned-subscription",
  "latest-search",
  "static-menu",
]);

function parseCase(source, file) {
  const match = /^---\n([\s\S]+?)\n---\n\n([\s\S]+)$/u.exec(source);
  if (!match) throw new Error(`${file}: expected frontmatter and a prompt`);

  const header = match[1];
  const prompt = match[2].trim();
  const id = /^id: (.+)$/mu.exec(header)?.[1];
  const title = /^title: (.+)$/mu.exec(header)?.[1];
  const verify = header.match(/^ {2}- npm run .+$/gmu) ?? [];
  const assertionSection = /assertions:\n((?: {2}- .+\n?)+)/u.exec(header)?.[1];
  const assertions = assertionSection?.match(/^ {2}- .+$/gmu) ?? [];

  if (!id || !title) throw new Error(`${file}: missing id or title`);
  if (prompt.length < 120) throw new Error(`${file}: prompt is too short`);
  if (verify.length === 0) throw new Error(`${file}: missing verify commands`);
  if (assertions.length < 3)
    throw new Error(`${file}: expected at least three assertions`);
  return { id, title, assertions: assertions.length };
}

const files = (await readdir(caseDirectory))
  .filter((file) => file.endsWith(".md"))
  .sort();
const cases = await Promise.all(
  files.map(async (file) =>
    parseCase(await readFile(new URL(file, caseDirectory), "utf8"), file),
  ),
);
const actualIds = new Set(cases.map(({ id }) => id));

if (actualIds.size !== cases.length) throw new Error("Duplicate eval case ID");
if (
  actualIds.size !== expectedIds.size ||
  [...expectedIds].some((id) => !actualIds.has(id))
) {
  throw new Error("Agent eval corpus does not contain the five required cases");
}

console.log(
  `Validated ${cases.length} agent evals with ${cases.reduce((total, item) => total + item.assertions, 0)} assertions.`,
);
