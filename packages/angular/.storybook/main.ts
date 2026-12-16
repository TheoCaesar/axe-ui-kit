import type { StorybookConfig } from "@analogjs/storybook-angular";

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
};

export default config;
