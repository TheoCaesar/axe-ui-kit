import { INPUT_SIZES, INPUT_VARIANTS, TAGS_POSITIONS } from "@nexa-ui/core";
import { TagsInput } from "@nexa-ui/react";
import { bool, number, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Skills"),
    placeholder: text("Add a skill"),
    max: number(5, 1, 10),
    variant: oneOf(INPUT_VARIANTS, "outline"),
    size: oneOf(INPUT_SIZES, "md"),
    tagsPosition: oneOf(TAGS_POSITIONS, "inside"),
    clearable: bool(),
    addOnBlur: bool(),
    invalid: bool(),
    disabled: bool(),
  },
  always: ["label", "placeholder", "max"],
  render: (props) => <TagsInput {...props} />,
  react: (a) => `<TagsInput${a} />`,
  angular: (a) => `<nexa-tags-input${a} [(value)]="value" />`,
} satisfies PlaygroundSpec;
