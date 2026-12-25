import { FINANCE_VARIANTS, RATE_TICKER_VARIANTS } from "@nexa-ui/core";
import { RateTicker } from "@nexa-ui/react";
import { TICKER } from "../../examples/finance-data";
import { bool, number, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    layout: oneOf(RATE_TICKER_VARIANTS, "scroll"),
    duration: number(40, 10, 120, 5),
    variant: oneOf(FINANCE_VARIANTS, "filled"),
    bordered: bool(),
  },
  wide: true,
  render: (props) => <RateTicker items={TICKER} locale="en" {...props} />,
  react: (a) => `<RateTicker items={rates}${a} />`,
  angular: (a) => `<nexa-rate-ticker [items]="rates"${a} />`,
} satisfies PlaygroundSpec;
