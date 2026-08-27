import { playwright } from "@vitest/browser-playwright";
import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

const browser = (process.env.BROWSER ?? "chromium") as
  "chromium" | "firefox" | "webkit";

export default defineConfig({
  build: {
    outDir: "dev",
    emptyOutDir: true,
    rolldownOptions: {
      input: {
        guide: resolve(import.meta.dirname, "examples/guide/index.html"),
        pixelParty: resolve(
          import.meta.dirname,
          "examples/pixel-party/index.html",
        ),
        counter: resolve(import.meta.dirname, "examples/core/index.html"),
        todo: resolve(import.meta.dirname, "examples/todo/index.html"),
        snapshot: resolve(import.meta.dirname, "examples/SnapShot/index.html"),
      },
    },
  },
  test: {
    projects: [
      {
        test: {
          name: "unit",
          environment: "node",
          include: ["tests/reactive/**/*.test.ts"],
        },
      },
      {
        test: {
          name: "browser",
          include: ["tests/browser/**/*.test.ts"],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser }],
          },
        },
      },
    ],
  },
});
