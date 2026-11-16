import { build } from "esbuild";
import { dirname, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin, ResolvedConfig, ViteDevServer } from "vite";

/** Entry module and optional HTML outlet marker for one static page. */
export interface StaticPageOptions {
  readonly entry: string;
  readonly outlet?: string;
}

/** Maps output HTML paths to flub static page entries. */
export interface FlubStaticOptions {
  readonly pages: Readonly<Record<string, string | StaticPageOptions>>;
}

interface ResolvedPage {
  readonly entry: string;
  readonly outlet: string;
}

interface RenderedEntry {
  readonly html: string;
  readonly inputs: readonly string[];
}

const DEFAULT_OUTLET = "<!--flub-static-->";

function rendererPath(): string {
  const modulePath = fileURLToPath(import.meta.url);
  return resolve(dirname(modulePath), `render${extname(modulePath)}`);
}

async function renderEntry(
  entry: string,
  root: string,
): Promise<RenderedEntry> {
  const result = await build({
    absWorkingDir: root,
    bundle: true,
    format: "esm",
    metafile: true,
    platform: "node",
    target: "node20",
    write: false,
    stdin: {
      contents: [
        `import Page from ${JSON.stringify(entry)};`,
        `import { renderToString } from ${JSON.stringify(rendererPath())};`,
        "export default renderToString(Page);",
      ].join("\n"),
      loader: "ts",
      resolveDir: dirname(entry),
      sourcefile: "flub-static-entry.ts",
    },
  });
  const output = result.outputFiles[0];
  if (!output) throw new Error("@flub/static did not produce a server bundle.");

  const encoded = Buffer.from(output.text).toString("base64");
  const module = (await import(
    `data:text/javascript;base64,${encoded}#${Date.now()}`
  )) as { readonly default?: unknown };
  if (typeof module.default !== "string") {
    throw new TypeError("A static page entry must default-export a component.");
  }
  return {
    html: module.default,
    inputs: Object.keys(result.metafile.inputs),
  };
}

/** Creates the Vite plugin that renders selected flub pages into their HTML. */
export function flubStatic(options: FlubStaticOptions): Plugin {
  let config: ResolvedConfig;
  let pages = new Map<string, ResolvedPage>();
  let server: ViteDevServer | undefined;
  const watchedInputs = new Set<string>();

  return {
    name: "flub-static",
    enforce: "pre",
    configResolved(resolvedConfig) {
      config = resolvedConfig;
      pages = new Map(
        Object.entries(options.pages).map(([htmlPath, page]) => {
          const normalized = typeof page === "string" ? { entry: page } : page;
          return [
            resolve(config.root, htmlPath),
            {
              entry: resolve(config.root, normalized.entry),
              outlet: normalized.outlet ?? DEFAULT_OUTLET,
            },
          ];
        }),
      );
    },
    configureServer(devServer) {
      server = devServer;
      for (const page of pages.values()) watchedInputs.add(page.entry);
      devServer.watcher.add([...watchedInputs]);
      const reload = (file: string) => {
        if (watchedInputs.has(file)) {
          devServer.ws.send({ type: "full-reload", path: "*" });
        }
      };
      devServer.watcher.on("change", reload);
      return () => {
        devServer.watcher.off("change", reload);
        server = undefined;
      };
    },
    transformIndexHtml: {
      order: "pre",
      async handler(html, context) {
        const page = pages.get(resolve(context.filename));
        if (!page) return;
        if (!html.includes(page.outlet)) {
          throw new Error(
            `Static page ${context.filename} is missing ${page.outlet}.`,
          );
        }

        const rendered = await renderEntry(page.entry, config.root);
        for (const input of rendered.inputs) {
          if (!input.includes("node_modules") && !input.startsWith("<")) {
            const file = resolve(config.root, input);
            watchedInputs.add(file);
            server?.watcher.add(file);
          }
        }
        return html.replace(page.outlet, rendered.html);
      },
    },
  };
}
