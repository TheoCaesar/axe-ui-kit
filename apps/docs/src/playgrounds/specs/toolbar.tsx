import { BUTTON_VARIANTS, SURFACE_VARIANTS, TOOLBAR_SIZES } from "@nexa-ui/core";
import {
  Button,
  ToggleGroup,
  ToggleGroupItem,
  Toolbar,
  ToolbarSeparator,
  ToolbarSpacer,
  ToolbarText,
} from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  wide: true,
  controls: {
    size: oneOf(TOOLBAR_SIZES, "md"),
    variant: oneOf(SURFACE_VARIANTS, "filled"),
    buttonVariant: oneOf(BUTTON_VARIANTS, "ghost"),
    bordered: bool(),
    fit: bool(),
  },
  render: (props) => (
    <Toolbar aria-label="Text" {...props}>
      <Button>Undo</Button>
      <ToolbarSeparator />
      <ToggleGroup selection="multiple" aria-label="Style">
        <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
        <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
      </ToggleGroup>
      <ToolbarSpacer />
      <ToolbarText>Saved</ToolbarText>
      <Button variant="primary">Publish</Button>
    </Toolbar>
  ),
  react: (a) => `<Toolbar aria-label="Text"${a}>
  <Button>Undo</Button>
  <ToolbarSeparator />
  <ToggleGroup selection="multiple" aria-label="Style">
    <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
    <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
  </ToggleGroup>
  <ToolbarSpacer />
  <ToolbarText>Saved</ToolbarText>
  <Button variant="primary">Publish</Button>
</Toolbar>`,
  angular: (a) => `<nexa-toolbar aria-label="Text"${a}>
  <button nexaButton>Undo</button>
  <nexa-toolbar-separator />
  <nexa-toggle-group selection="multiple" aria-label="Style">
    <button nexaToggleItem value="bold">Bold</button>
    <button nexaToggleItem value="italic">Italic</button>
  </nexa-toggle-group>
  <nexa-toolbar-spacer />
  <span nexaToolbarText>Saved</span>
  <button nexaButton variant="primary">Publish</button>
</nexa-toolbar>`,
} satisfies PlaygroundSpec;
