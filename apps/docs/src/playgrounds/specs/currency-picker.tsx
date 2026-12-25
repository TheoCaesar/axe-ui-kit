import { CURRENCY_GROUPS } from "@nexa-ui/core";
import { CurrencyPicker } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Currency"),
    locale: oneOf(["en", "nl", "de", "fr", "ja"], "en"),
    groupBy: oneOf(CURRENCY_GROUPS, "continent"),
    hideFlags: bool(),
    size: oneOf(["sm", "md", "lg"], "md"),
    disabled: bool(),
  },
  always: ["label"],
  render: (props) => (
    <div style={{ width: "min(340px, 80vw)" }}>
      <CurrencyPicker defaultValue="EUR" fullWidth {...props} />
    </div>
  ),
  react: (a) => `<CurrencyPicker defaultValue="EUR"${a} />`,
  angular: (a) => `<nexa-currency-picker value="EUR"${a} />`,
} satisfies PlaygroundSpec;
