import { BUTTON_COLORS, BUTTON_SIZES, BUTTON_VARIANTS } from "@nexa-ui/core";
import { Button } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Save changes", null),
    variant: oneOf(BUTTON_VARIANTS, "primary"),
    color: oneOf(BUTTON_COLORS),
    size: oneOf(BUTTON_SIZES, "md"),
    loading: bool(),
    disabled: bool(),
    fullWidth: bool(),
  },
  render: ({ label, ...props }) => <Button {...props}>{label}</Button>,
  react: (a, { label }) => `<Button${a}>${label}</Button>`,
  angular: (a, { label }) => `<button nexaButton${a}>${label}</button>`,
} satisfies PlaygroundSpec;
