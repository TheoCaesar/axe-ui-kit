import type { StorybookConfig } from "@storybook/react-vite";
import { fileURLToPath } from "node:url";
import { mergeConfig } from "vite";

// Storybook is a workshop for components: each *.stories.tsx file shows a
// component in different states. Run with `pnpm storybook:react` from the root.
const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  stories: ["../src/**/*.stories.@(ts|tsx)"],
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
