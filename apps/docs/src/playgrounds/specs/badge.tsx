import { BADGE_COLORS, BADGE_SIZES, BADGE_VARIANTS } from "@nexa-ui/core";
import { Badge } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Beta", null),
    variant: oneOf(BADGE_VARIANTS, "subtle"),
    color: oneOf(BADGE_COLORS, "neutral"),
    size: oneOf(BADGE_SIZES, "md"),
    pill: bool(),
    bordered: bool(),
  },
  render: ({ label, ...props }) => <Badge {...props}>{label}</Badge>,
  react: (a, { label }) => `<Badge${a}>${label}</Badge>`,
  angular: (a, { label }) => `<span nexaBadge${a}>${label}</span>`,
} satisfies PlaygroundSpec;
