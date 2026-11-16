import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";

import { chromium, firefox, webkit } from "playwright";
import { createServer } from "vite";

const browsers = { chromium, firefox, webkit };
const browserName = globalThis.process.env.BROWSER ?? "chromium";
const browserType = browsers[browserName];
assert.ok(browserType, `Unsupported browser: ${browserName}`);

const guideRoot = new globalThis.URL("../examples/guide/", import.meta.url);
const guideFiles = await readdir(guideRoot, { recursive: true });
for (const file of guideFiles.filter((name) => name.endsWith(".ts"))) {
  const source = await readFile(new globalThis.URL(file, guideRoot), "utf8");
  const lines = source.split(/\r?\n/).length;
  assert.ok(
    lines <= 300,
    `${file} has ${lines} lines; guide modules allow 300.`,
  );
}

const server = await createServer({
  logLevel: "silent",
  server: { host: "127.0.0.1", port: 0 },
});
let browser;

try {
  await server.listen();
  const serverUrl = server.resolvedUrls?.local[0];
  assert.ok(serverUrl, "Vite did not expose a local URL.");
  const guideUrl = new globalThis.URL("examples/guide/", serverUrl).href;

  browser = await browserType.launch({ headless: true });
  const staticPage = await browser.newPage({ javaScriptEnabled: false });
  await staticPage.goto(guideUrl, { waitUntil: "domcontentloaded" });
  assert.match(await staticPage.locator("h1").innerText(), /Reactive UI/);
  assert.equal(await staticPage.locator("main > section").count(), 11);
  assert.match(
    await staticPage.locator("#dom").innerText(),
    /Start with static HTML/,
  );
  assert.equal(
    await staticPage.locator("[data-guide-search-panel]").isHidden(),
    true,
  );
  assert.equal(
    await staticPage.locator('#agents a[href="/llms.txt"]').count(),
    1,
  );
  assert.equal(
    await staticPage.locator('#agents a[href="/llms-full.txt"]').count(),
    1,
  );
  await staticPage.close();

  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
  });
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error));

  await page.goto(guideUrl, { waitUntil: "domcontentloaded" });
  await page.locator("h1").waitFor();
  assert.match(await page.locator("h1").first().innerText(), /Reactive UI/);
  assert.equal(await page.locator("main > section").count(), 11);
  assert.ok(
    (await page.locator(".code-block .token--keyword").count()) > 0,
    "code examples should highlight JavaScript keywords",
  );
  assert.ok(
    (await page.locator(".code-block .token--string").count()) > 0,
    "code examples should highlight strings",
  );
  assert.ok(
    (await page.locator(".code-block .token--function").count()) > 0,
    "code examples should highlight function calls",
  );
  assert.match(
    await page.locator(".code-block code").first().innerText(),
    /import \{ Btn, Text, mount, signal \}/,
  );

  await page.getByRole("button", { name: "Increase count" }).click();
  assert.equal(await page.locator(".counter-demo output").innerText(), "1");

  assert.equal(await page.locator(".element-tags code").count(), 112);
  await page.getByLabel("Filter factories").fill("table");
  assert.equal(await page.locator(".element-tags code").count(), 1);
  assert.equal(await page.locator(".element-tags code").innerText(), "Table");
  await page.getByLabel("Filter factories").fill("");

  await page.getByLabel("Display name").fill("Grace");
  await page.getByLabel("Role").selectOption("designer");
  await page.getByRole("button", { name: "Save profile" }).click();
  assert.equal(
    await page.locator(".workbench-status").innerText(),
    "Grace saved as designer.",
  );

  await page.getByRole("button", { name: "Open dialog" }).click();
  assert.equal(
    await page
      .getByRole("dialog", { name: "Controlled by a signal." })
      .isVisible(),
    true,
  );
  await page.getByRole("button", { name: "Close dialog" }).click();

  await page.getByRole("button", { name: "Search documentation" }).click();
  await page.locator(".search-box input").fill("portal");
  assert.equal(await page.locator(".search-results a").count(), 1);
  await page.keyboard.press("Escape");

  await page.locator("#context").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: /Open a portal/ }).click();
  assert.match(
    await page.locator(".portal-card").innerText(),
    /Theme:?.*paper|paper/i,
  );
  assert.equal(
    await page
      .getByRole("button", { name: "Close portal" })
      .evaluate((button) => button === globalThis.document.activeElement),
    true,
  );
  await page.getByRole("button", { name: "Close portal" }).click();

  await page.getByRole("button", { name: "Switch to night theme" }).click();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "night");
  const inkSectionChannels = await page
    .locator("#reactivity")
    .evaluate((node) =>
      globalThis
        .getComputedStyle(node)
        .backgroundColor.match(/\d+/g)
        ?.slice(0, 3)
        .map(Number),
    );
  assert.ok(
    inkSectionChannels &&
      inkSectionChannels.reduce((sum, channel) => sum + channel, 0) < 100,
    "ink sections should remain dark in night mode",
  );

  assert.deepEqual(pageErrors, []);
  assert.equal(
    await page.evaluate(
      () =>
        globalThis.document.documentElement.scrollWidth ===
        globalThis.document.documentElement.clientWidth,
    ),
    true,
  );

  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
  });
  mobile.on("pageerror", (error) => pageErrors.push(error));
  await mobile.goto(guideUrl, { waitUntil: "domcontentloaded" });
  await mobile.getByRole("button", { name: "Open navigation" }).click();
  assert.equal(await mobile.locator(".mobile-rail").isVisible(), true);
  assert.equal(
    await mobile.evaluate(
      () =>
        globalThis.document.documentElement.scrollWidth ===
        globalThis.document.documentElement.clientWidth,
    ),
    true,
  );
  assert.deepEqual(pageErrors, []);
} finally {
  await browser?.close();
  await server.close();
}
