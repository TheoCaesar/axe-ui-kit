/// <reference types="vite/client" />
import type { Preview } from "@analogjs/storybook-angular";
import { applyTheme, globalTypes, initialGlobals } from "./theme";
// The design tokens (CSS variables generated from tokens.ts at build time)…
import "@nexa-ui/tokens/tokens.css";
// …and every component stylesheet straight from its source, the same files in
// the same order as the bundled nexa-ui.css. Edits show up live, new files too.
import.meta.glob("../../tokens/src/components/*.css", { eager: true });

const preview: Preview = {
  parameters: { layout: "centered" },
  globalTypes,
  initialGlobals,
  decorators: [
    (story, { globals }) => {
      applyTheme(globals);
      return story();
    },
  ],
};

export default preview;
