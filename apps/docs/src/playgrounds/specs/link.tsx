import { LINK_COLORS, LINK_UNDERLINES } from "@nexa-ui/core";
import { Link } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    text: text("See our prices", null),
    color: oneOf(LINK_COLORS, "primary"),
    underline: oneOf(LINK_UNDERLINES, "always"),
    external: bool(),
    disabled: bool(),
  },
  render: ({ text, ...props }) => (
    <Link href="#examples" {...props}>
      {text}
    </Link>
  ),
  react: (a, { text }) => `<Link href="/prices"${a}>${text}</Link>`,
  angular: (a, { text }) => `<a nexaLink href="/prices"${a}>${text}</a>`,
} satisfies PlaygroundSpec;
