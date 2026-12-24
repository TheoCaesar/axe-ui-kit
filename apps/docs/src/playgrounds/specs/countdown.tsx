import { COUNTDOWN_SIZES, COUNTDOWN_VARIANTS } from "@nexa-ui/core";
import { Countdown } from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

const launch = Date.now() + 12.4 * 24 * 60 * 60_000;

export default {
  controls: {
    variant: oneOf(COUNTDOWN_VARIANTS, "boxes"),
    size: oneOf(COUNTDOWN_SIZES, "md"),
    locale: oneOf(["en", "nl", "fr", "de"], "en"),
    bordered: bool(),
  },
  render: (props) => <Countdown to={launch} {...props} />,
  react: (a) => `<Countdown to="2027-01-01T00:00:00Z"${a} />`,
  angular: (a) => `<nexa-countdown to="2027-01-01T00:00:00Z"${a} />`,
} satisfies PlaygroundSpec;
