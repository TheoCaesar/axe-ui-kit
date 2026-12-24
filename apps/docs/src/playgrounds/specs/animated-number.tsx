import { AnimatedNumber } from "@nexa-ui/react";
import { number, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    value: number(12500, 0, 50000, 500),
    duration: number(1200, 200, 4000, 200),
    prefix: text(""),
    suffix: text("+"),
    locale: oneOf(["en", "nl", "fr"], "en"),
  },
  always: ["value", "suffix"],
  render: (props) => <AnimatedNumber style={{ fontSize: "2.5rem" }} {...props} />,
  react: (a) => `<AnimatedNumber${a} />`,
  angular: (a) => `<nexa-animated-number${a} />`,
} satisfies PlaygroundSpec;
