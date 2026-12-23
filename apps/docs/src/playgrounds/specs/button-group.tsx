import { BUTTON_GROUP_ORIENTATIONS, BUTTON_SIZES, BUTTON_VARIANTS } from "@nexa-ui/core";
import { Button, ButtonGroup } from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    variant: oneOf(BUTTON_VARIANTS, "primary"),
    size: oneOf(BUTTON_SIZES, "md"),
    orientation: oneOf(BUTTON_GROUP_ORIENTATIONS, "horizontal"),
    attached: bool(true),
    fullWidth: bool(),
    disabled: bool(),
  },
  render: (props) => (
    <ButtonGroup aria-label="Document" {...props}>
      <Button>Edit</Button>
      <Button>Copy</Button>
      <Button>Share</Button>
    </ButtonGroup>
  ),
  react: (a) => `<ButtonGroup aria-label="Document"${a}>
  <Button>Edit</Button>
  <Button>Copy</Button>
  <Button>Share</Button>
</ButtonGroup>`,
  angular: (a) => `<nexa-button-group aria-label="Document"${a}>
  <button nexaButton>Edit</button>
  <button nexaButton>Copy</button>
  <button nexaButton>Share</button>
</nexa-button-group>`,
} satisfies PlaygroundSpec;
