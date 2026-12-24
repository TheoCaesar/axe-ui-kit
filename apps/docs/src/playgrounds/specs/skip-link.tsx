import { SkipLink } from "@nexa-ui/react";
import { text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: { text: text("Skip to content", null) },
  render: ({ text }) => (
    <div>
      <SkipLink href="#examples">{text}</SkipLink>
      <p>Click here and press Shift+Tab: the link shows up at the top of the window.</p>
    </div>
  ),
  react: (_, { text }) => `<SkipLink href="#main">${text}</SkipLink>`,
  angular: (_, { text }) => `<a nexaSkipLink href="#main">${text}</a>`,
} satisfies PlaygroundSpec;
