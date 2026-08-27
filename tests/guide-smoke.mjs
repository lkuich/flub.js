import assert from "node:assert/strict";

import { chromium, firefox, webkit } from "playwright";
import { createServer } from "vite";

const browsers = { chromium, firefox, webkit };
const browserName = globalThis.process.env.BROWSER ?? "chromium";
const browserType = browsers[browserName];
assert.ok(browserType, `Unsupported browser: ${browserName}`);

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
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
  });
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error));

  await page.goto(guideUrl, { waitUntil: "domcontentloaded" });
  await page.locator("h1").waitFor();
  assert.match(await page.locator("h1").first().innerText(), /Reactive UI/);
  assert.equal(await page.locator("main > section").count(), 9);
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
