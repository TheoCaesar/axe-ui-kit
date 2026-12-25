import { AMOUNT_COLORS, AMOUNT_SIZES, MONEY_SIGNS } from "@nexa-ui/core";
import { Amount } from "@nexa-ui/react";
import { bool, number, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    value: number(1234.56, -5000, 5000, 0.01),
    currency: oneOf(["EUR", "USD", "GBP", "JPY", "KES"], "EUR"),
    locale: oneOf(["en", "nl", "de", "fr", "ja"], "en"),
    size: oneOf(AMOUNT_SIZES, "md"),
    sign: oneOf(MONEY_SIGNS, "auto"),
    color: oneOf(AMOUNT_COLORS, "none"),
    smallCents: bool(),
    compact: bool(),
    uppercase: bool(true),
    hidden: bool(false, "hideAmount"),
    crossed: bool(),
  },
  always: ["value", "currency"],
  render: (props) => <Amount {...props} />,
  react: (a) => `<Amount${a} />`,
  angular: (a) => `<nexa-amount${a} />`,
} satisfies PlaygroundSpec;
