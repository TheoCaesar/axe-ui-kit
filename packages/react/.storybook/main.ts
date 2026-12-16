import type { StorybookConfig } from "@storybook/react-vite";

// Storybook is a workshop for components: each *.stories.tsx file shows a
// component in different states. Run with `pnpm storybook:react` from the root.
const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  stories: ["../src/**/*.stories.@(ts|tsx)"],
};

export default config;
