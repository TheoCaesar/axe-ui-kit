import { INPUT_SIZES, INPUT_VARIANTS } from "@nexa-ui/core";
import { DateRangePicker } from "@nexa-ui/react";
import { bool, number, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Period"),
    numberOfMonths: number(2, 1, 3),
    locale: oneOf(["en-US", "en-GB", "nl-NL", "fr-FR", "ja-JP"], "en-US"),
    variant: oneOf(INPUT_VARIANTS, "outline"),
    size: oneOf(INPUT_SIZES, "md"),
    clearable: bool(),
    openOnClick: bool(),
    invalid: bool(),
    disabled: bool(),
  },
  always: ["label"],
  render: (props) => <DateRangePicker {...props} />,
  react: (a) => `<DateRangePicker${a} />`,
  angular: (a) => `<nexa-date-range-picker${a} [(value)]="value" />`,
} satisfies PlaygroundSpec;
