import angular from "@analogjs/vite-plugin-angular";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import { defineConfig } from "astro/config";
import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import type { Plugin, ViteDevServer } from "vite";

/** Astro builds pages on the "server". This tells Angular that the code for the browser is for the browser. */
const angularInBrowser: Plugin = {
  name: "nexa-docs:angular-in-browser",
  configEnvironment: (name) => (name === "client" ? { define: { ngServerMode: "false" } } : undefined),
};

/**
 * `pnpm docs:dev` reads React, the core and the code of the tokens from src/, not from dist/. A build empties dist/ for a
 * moment and fills it a while later. A page that loads in between has a component that isn't there yet, and crashes. And
 * the server keeps the first dist/ it loaded, so a function that is added later "is not a function" until a restart. Now
 * you also see a change in the kit at once. (Angular still comes from dist/, because it needs its own compiler.)
 */
const kitFromSource: Plugin = {
  name: "nexa-docs:kit-from-source",
  config: (_, { command }) =>
    command === "serve"
      ? {
          resolve: {
            alias: ["core", "react", "tokens"].map((name) => ({
              find: new RegExp(`^@nexa-ui/${name}$`),
              replacement: fileURLToPath(new URL(`../../packages/${name}/src/index.ts`, import.meta.url)),
            })),
          },
        }
      : undefined,
};

const tokensFolder = fileURLToPath(new URL("../../packages/tokens/", import.meta.url)).replaceAll("\\", "/");
const STYLES = "virtual:nexa-ui.css";

/**
 * The same for the styles: `pnpm docs:dev` puts nexa-ui.css together from src/. The server kept the file it started with.
 * So a new component had no styles until a restart, and a chart was black.
 */
const stylesFromSource = (): Plugin => {
  let server: ViteDevServer | undefined;
  return {
    name: "nexa-docs:styles-from-source",
    apply: "serve",
    enforce: "pre",
    configureServer(dev) {
      server = dev;
      dev.watcher.add(`${tokensFolder}src`);
      dev.watcher.on("all", (_, file) => {
        const changed = file.replaceAll("\\", "/");
        if (!changed.startsWith(`${tokensFolder}src/`) || changed.endsWith(".test.ts")) return;
        for (const { moduleGraph, hot } of Object.values(dev.environments)) {
          const module = moduleGraph.getModuleById(`\0${STYLES}`);
          if (module) moduleGraph.invalidateModule(module);
          hot.send({ type: "full-reload" });
        }
      });
    },
    resolveId: (id) => (id === "@nexa-ui/tokens/nexa-ui.css" ? `\0${STYLES}` : undefined),
    async load(id) {
      if (id !== `\0${STYLES}` || !server) return undefined;
      const { tokensToCss } = await server.ssrLoadModule(`${tokensFolder}scripts/tokens-css.ts`);
      const folder = `${tokensFolder}src/components/`;
      const files = (await readdir(folder)).filter((file) => file.endsWith(".css")).sort();
      const styles = await Promise.all(files.map((file) => readFile(folder + file, "utf8")));
      return [(tokensToCss as () => string)(), ...styles].join("\n");
    },
  };
};

/** Code in the light and the dark theme. Which one shows is up to site.css. */
const shikiConfig = {
  themes: { light: "github-light-high-contrast", dark: "github-dark-default" },
  defaultColor: false,
} as const;

export default defineConfig({
  // The address, and the folder it is in ("/" for its own domain). .github/workflows/docs.yml sets them.
  site: process.env.SITE_URL,
  base: process.env.SITE_BASE || "/",
  integrations: [react(), mdx()],
  markdown: { shikiConfig },
  devToolbar: { enabled: false },
  vite: {
    plugins: [
      angular({ tsconfig: "tsconfig.angular.json" }),
      angularInBrowser,
      kitFromSource,
      stylesFromSource(),
    ],
  },
});
