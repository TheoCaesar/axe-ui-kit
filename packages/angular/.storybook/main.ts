import type { StorybookConfig } from "@analogjs/storybook-angular";
import { fileURLToPath } from "node:url";
import { mergeConfig } from "vite";

// Storybook for Angular, powered by Vite through Analog's integration
// (the official @storybook/angular framework still runs on webpack).
// Run with `pnpm storybook:angular` from the repository root.
const config: StorybookConfig = {
  stories: ["../src/**/*.stories.ts"],
  framework: {
    name: "@analogjs/storybook-angular",
    options: {
      // Angular 22 apps are zoneless by default, so we don't load zone.js.
      experimentalZoneless: true,
    },
  },
  // Read @nexa-ui/core from its source, not its dist/ build, so Storybook can
  // never show an older core than the code on disk, and core edits reload live.
  viteFinal: (viteConfig) =>
    mergeConfig(viteConfig, {
      resolve: {
        alias: [
          {
            find: /^@nexa-ui\/core$/,
            replacement: fileURLToPath(new URL("../../core/src/index.ts", import.meta.url)),
          },
        ],
      },
    }),
};

export default config;
