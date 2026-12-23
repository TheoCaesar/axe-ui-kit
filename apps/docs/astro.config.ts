import angular from "@analogjs/vite-plugin-angular";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import { defineConfig } from "astro/config";
import type { Plugin } from "vite";

/** Astro builds pages on the "server". This tells Angular that the code for the browser is for the browser. */
const angularInBrowser: Plugin = {
  name: "nexa-docs:angular-in-browser",
  configEnvironment: (name) => (name === "client" ? { define: { ngServerMode: "false" } } : undefined),
};

/** Code in the light and the dark theme. Which one shows is up to site.css. */
const shikiConfig = {
  themes: { light: "github-light-high-contrast", dark: "github-dark-default" },
  defaultColor: false,
} as const;

export default defineConfig({
  // Set these two when the site goes online: the address, and the folder it is in ("/" for its own domain).
  site: process.env.SITE_URL,
  base: process.env.SITE_BASE ?? "/",
  integrations: [react(), mdx()],
  markdown: { shikiConfig },
  devToolbar: { enabled: false },
  vite: { plugins: [angular({ tsconfig: "tsconfig.angular.json" }), angularInBrowser] },
});
