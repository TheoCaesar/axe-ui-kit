import { TEXTAREA_RESIZE, TEXTAREA_SIZES, TEXTAREA_VARIANTS } from "@nexa-ui/core";
import { Textarea } from "@nexa-ui/react";
import { bool, number, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Comment"),
    placeholder: text("Write something…"),
    rows: number(3, 1, 10),
    variant: oneOf(TEXTAREA_VARIANTS, "outline"),
    size: oneOf(TEXTAREA_SIZES, "md"),
    resize: oneOf(TEXTAREA_RESIZE, "vertical"),
    autoResize: bool(),
    invalid: bool(),
    disabled: bool(),
  },
  always: ["label", "placeholder"],
  render: (props) => (
    <div className="demo-field">
      <Textarea fullWidth {...props} />
    </div>
  ),
  react: (a) => `<Textarea${a} />`,
  angular: (a) => `<nexa-textarea${a} />`,
} satisfies PlaygroundSpec;
