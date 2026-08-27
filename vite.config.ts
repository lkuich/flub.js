import { playwright } from "@vitest/browser-playwright";
import { flubStatic } from "@flub/static/vite";
import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

const browser = (process.env.BROWSER ?? "chromium") as
  "chromium" | "firefox" | "webkit";

export default defineConfig({
  plugins: [
    flubStatic({
      pages: {
        "examples/guide/index.html": "examples/guide/page.ts",
      },
    }),
  ],
  build: {
    outDir: "dev",
    emptyOutDir: true,
    rolldownOptions: {
      input: {
        guide: resolve(import.meta.dirname, "examples/guide/index.html"),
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
          include: ["tests/reactive/**/*.test.ts", "tests/static/**/*.test.ts"],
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
