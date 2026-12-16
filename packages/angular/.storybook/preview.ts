import type { Preview } from "@analogjs/storybook-angular";
// The shared styles, exactly as an app would import them.
import "@axe-ui/tokens/axe-ui.css";

const preview: Preview = {
  parameters: { layout: "centered" },
};

export default preview;
