import { CALENDAR_MODES, INPUT_SIZES, INPUT_VARIANTS } from "@nexa-ui/core";
import { DatePicker } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Date"),
    mode: oneOf(CALENDAR_MODES, "single"),
    locale: oneOf(["en-US", "en-GB", "nl-NL", "fr-FR", "ja-JP"], "en-US"),
    variant: oneOf(INPUT_VARIANTS, "outline"),
    size: oneOf(INPUT_SIZES, "md"),
    clearable: bool(),
    openOnClick: bool(),
    showToday: bool(),
    invalid: bool(),
    disabled: bool(),
  },
  always: ["label"],
  render: (props) => <DatePicker key={props.mode} {...props} />,
  react: (a) => `<DatePicker${a} />`,
  angular: (a) => `<nexa-date-picker${a} [(value)]="value" />`,
} satisfies PlaygroundSpec;
