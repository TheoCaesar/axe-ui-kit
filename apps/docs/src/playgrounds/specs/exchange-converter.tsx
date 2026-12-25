import { FINANCE_VARIANTS } from "@nexa-ui/core";
import { ExchangeConverter } from "@nexa-ui/react";
import { RATES } from "../../examples/finance-data";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: { variant: oneOf(FINANCE_VARIANTS, "filled"), bordered: bool() },
  wide: true,
  render: (props) => <ExchangeConverter rates={RATES} locale="en" {...props} />,
  react: (a) => `<ExchangeConverter rates={rates}${a} />`,
  angular: (a) => `<nexa-exchange-converter [rates]="rates"${a} />`,
} satisfies PlaygroundSpec;
