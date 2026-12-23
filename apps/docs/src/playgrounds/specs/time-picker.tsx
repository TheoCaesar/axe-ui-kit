import { INPUT_SIZES, INPUT_VARIANTS, TIME_PICKER_VIEWS } from "@nexa-ui/core";
import { TimePicker } from "@nexa-ui/react";
import { bool, number, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Start"),
    view: oneOf(TIME_PICKER_VIEWS, "columns"),
    step: number(15, 5, 60, 5),
    locale: oneOf(["en-US", "en-GB", "nl-NL", "de-DE", "ko-KR"], "en-US"),
    variant: oneOf(INPUT_VARIANTS, "outline"),
    size: oneOf(INPUT_SIZES, "md"),
    showNow: bool(),
    clearable: bool(),
    invalid: bool(),
    disabled: bool(),
  },
  always: ["label", "step"],
  render: (props) => <TimePicker defaultValue="09:30" {...props} />,
  react: (a) => `<TimePicker${a} />`,
  angular: (a) => `<nexa-time-picker${a} [(value)]="value" />`,
} satisfies PlaygroundSpec;
