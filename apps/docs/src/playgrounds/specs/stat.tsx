import { STAT_ALIGNS, STAT_CHANGE_VARIANTS, STAT_GOOD_WHEN, STAT_SIZES } from "@nexa-ui/core";
import { Stat } from "@nexa-ui/react";
import { bool, number, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Visitors"),
    value: number(12480, 0, 50000, 10),
    change: number(12.5, -50, 50, 0.5),
    helpText: text("since last month"),
    size: oneOf(STAT_SIZES, "md"),
    align: oneOf(STAT_ALIGNS, "start"),
    goodWhen: oneOf(STAT_GOOD_WHEN, "up"),
    changeVariant: oneOf(STAT_CHANGE_VARIANTS, "plain"),
    loading: bool(),
  },
  always: ["label", "value", "change", "helpText"],
  render: (props) => <Stat {...props} label={props.label} value={props.value} style={{ minWidth: 200 }} />,
  react: (a) => `<Stat${a} />`,
  angular: (a) => `<nexa-stat${a} />`,
} satisfies PlaygroundSpec;
