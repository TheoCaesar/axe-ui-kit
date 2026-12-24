import { STATUS_INDICATOR_COLORS, STATUS_INDICATOR_SIZES, STATUS_INDICATOR_VARIANTS } from "@nexa-ui/core";
import { StatusIndicator } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    text: text("Online", null),
    color: oneOf(STATUS_INDICATOR_COLORS, "success"),
    variant: oneOf(STATUS_INDICATOR_VARIANTS, "plain"),
    size: oneOf(STATUS_INDICATOR_SIZES, "md"),
    pulse: bool(),
    icon: bool(false, "showIcon"),
    hideLabel: bool(),
    bordered: bool(),
  },
  always: ["color"],
  render: ({ text, ...props }) => <StatusIndicator {...props}>{text}</StatusIndicator>,
  react: (a, { text }) => `<StatusIndicator${a}>${text}</StatusIndicator>`,
  angular: (a, { text }) => `<nexa-status-indicator${a}>${text}</nexa-status-indicator>`,
} satisfies PlaygroundSpec;
