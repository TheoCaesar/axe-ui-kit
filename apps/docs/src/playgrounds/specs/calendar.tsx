import { CALENDAR_MODES, CALENDAR_SIZES } from "@nexa-ui/core";
import { Calendar } from "@nexa-ui/react";
import { bool, number, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    mode: oneOf(CALENDAR_MODES, "single"),
    size: oneOf(CALENDAR_SIZES, "md"),
    locale: oneOf(["en-US", "en-GB", "nl-NL", "fr-FR", "ar-EG", "ja-JP"], "en-US"),
    numberOfMonths: number(1, 1, 2),
    showWeekNumbers: bool(),
    showToday: bool(),
    disabled: bool(),
    bordered: bool(),
  },
  render: (props) => <Calendar key={props.mode} {...props} />,
  react: (a) => `<Calendar${a} />`,
  angular: (a) => `<nexa-calendar${a} [(value)]="value" />`,
} satisfies PlaygroundSpec;
