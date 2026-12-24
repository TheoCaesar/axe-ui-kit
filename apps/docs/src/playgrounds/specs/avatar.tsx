import { AVATAR_COLORS, AVATAR_SHAPES, AVATAR_SIZES, AVATAR_STATUSES } from "@nexa-ui/core";
import { Avatar } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    name: text("Ada Lovelace"),
    size: oneOf(AVATAR_SIZES, "md"),
    shape: oneOf(AVATAR_SHAPES, "circle"),
    color: oneOf(AVATAR_COLORS, "auto"),
    status: oneOf(AVATAR_STATUSES),
    bordered: bool(),
  },
  always: ["name"],
  render: (props) => <Avatar {...props} />,
  react: (a) => `<Avatar${a} />`,
  angular: (a) => `<nexa-avatar${a} />`,
} satisfies PlaygroundSpec;
