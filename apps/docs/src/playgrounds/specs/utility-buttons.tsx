import { BUTTON_SIZES, BUTTON_VARIANTS, MORE_BUTTON_ORIENTATIONS } from "@nexa-ui/core";
import { BackButton, CloseButton, MenuItem, MoreButton } from "@nexa-ui/react";
import { oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    variant: oneOf(BUTTON_VARIANTS, "secondary"),
    size: oneOf(BUTTON_SIZES, "md"),
    orientation: oneOf(MORE_BUTTON_ORIENTATIONS, "horizontal", null),
  },
  render: ({ orientation, ...props }) => (
    <div className="demo-row">
      <BackButton {...props} />
      <CloseButton {...props} />
      <MoreButton orientation={orientation} {...props}>
        <MenuItem>Rename</MenuItem>
        <MenuItem>Duplicate</MenuItem>
      </MoreButton>
    </div>
  ),
  react: (a, { orientation }) => `<BackButton${a} />
<CloseButton${a} />
<MoreButton${orientation === "vertical" ? ' orientation="vertical"' : ""}${a}>
  <MenuItem>Rename</MenuItem>
  <MenuItem>Duplicate</MenuItem>
</MoreButton>`,
  angular: (a, { orientation }) => `<button nexaBackButton${a}></button>
<button nexaCloseButton${a}></button>
<button nexaMoreButton${orientation === "vertical" ? ' orientation="vertical"' : ""}${a} [nexaMenuTrigger]="menu"></button>
<nexa-menu #menu>
  <button nexaMenuItem>Rename</button>
  <button nexaMenuItem>Duplicate</button>
</nexa-menu>`,
} satisfies PlaygroundSpec;
