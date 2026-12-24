import { INLINE_EDIT_SIZES } from "@nexa-ui/core";
import { InlineEdit } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Project name"),
    placeholder: text("No name yet"),
    size: oneOf(INLINE_EDIT_SIZES, "md"),
    multiline: bool(),
    buttons: bool(true),
    disabled: bool(),
  },
  always: ["label"],
  render: (props) => <InlineEdit defaultValue="Summer campaign" {...props} />,
  react: (a) => `<InlineEdit value={name} onValueChange={setName}${a} />`,
  angular: (a) => `<nexa-inline-edit [(value)]="name"${a} />`,
} satisfies PlaygroundSpec;
