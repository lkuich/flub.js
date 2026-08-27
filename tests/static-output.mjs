import assert from "node:assert/strict";
import { brotliCompressSync, constants } from "node:zlib";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const output = resolve("dev/examples/guide/index.html");
const html = await readFile(output, "utf8");

assert.match(html, /<h1>Reactive UI\./, "guide heading must be static HTML");
const mainHtml = html.match(/<main\b[\s\S]*?<\/main>/)?.[0] ?? "";
assert.equal(
  [...mainHtml.matchAll(/<section\b/g)].length,
  10,
  "all guide sections must be static HTML",
);
assert.doesNotMatch(html, /<!--flub(?:-|-->|\/)/, "markers must be removed");
assert.doesNotMatch(
  html,
  /enable JavaScript/i,
  "static content needs no warning",
);

const assetPaths = [
  ...html.matchAll(/<(?:script|link)[^>]+(?:src|href)="([^"]+\.js)"/g),
].map((match) => match[1]);
assert.ok(assetPaths.length > 0, "guide must include an enhancement module");

let rawBytes = 0;
let brotliBytes = 0;
for (const assetPath of assetPaths) {
  assert.ok(assetPath, "asset path must be present");
  const source = await readFile(resolve("dev", assetPath.replace(/^\//, "")));
  rawBytes += source.byteLength;
  brotliBytes += brotliCompressSync(source, {
    params: { [constants.BROTLI_PARAM_QUALITY]: 11 },
  }).byteLength;
}

const budget = 8 * 1024;
assert.ok(
  brotliBytes <= budget,
  `initial guide JS is ${brotliBytes} B Brotli; budget is ${budget} B`,
);
globalThis.console.log(
  `Static guide: ${html.length} B HTML; initial JS ${rawBytes} B raw / ${brotliBytes} B Brotli.`,
);
