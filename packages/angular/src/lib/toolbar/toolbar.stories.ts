import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  BUTTON_VARIANTS,
  SURFACE_VARIANTS,
  TOOLBAR_ORIENTATIONS,
  TOOLBAR_OVERFLOWS,
  TOOLBAR_SIZES,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { show } from "../finance/finance-story";
import { NEXA_MENU } from "../menu/menu";
import { NEXA_TOGGLE_GROUP } from "../toggle-group/toggle-group";
import { NEXA_TOOLBAR } from "./toolbar";

const imports = [NexaButton, ...NEXA_MENU, ...NEXA_TOGGLE_GROUP, ...NEXA_TOOLBAR];
const inside = `<nexa-toolbar-group aria-label="History"><button nexaButton>Undo</button><button nexaButton disabled>Redo</button></nexa-toolbar-group>
  <nexa-toolbar-separator />
  <nexa-toggle-group selection="multiple" aria-label="Style" [value]="['bold']"><button nexaToggleItem value="bold">Bold</button><button nexaToggleItem value="italic">Italic</button></nexa-toggle-group>
  <nexa-toolbar-separator />
  <button nexaButton [nexaMenuTrigger]="menu">Insert</button>
  <nexa-toolbar-spacer />
  <span nexaToolbarText>Saved</span>
  <button nexaButton variant="primary">Publish</button>`;
const after =
  "<nexa-menu #menu><button nexaMenuItem>Picture</button><button nexaMenuItem>Table</button></nexa-menu>";
const more = 'aria-label="Text"';

const meta: Meta = {
  title: "Components/Toolbar",
  parameters: { layout: "padded" },
  args: {
    size: "md",
    orientation: "horizontal",
    overflow: "wrap",
    variant: "filled",
    buttonVariant: "ghost",
    bordered: false,
    fit: false,
  },
  argTypes: {
    size: { control: "inline-radio", options: TOOLBAR_SIZES },
    orientation: { control: "inline-radio", options: TOOLBAR_ORIENTATIONS },
    overflow: { control: "inline-radio", options: TOOLBAR_OVERFLOWS },
    variant: { control: "select", options: SURFACE_VARIANTS },
    buttonVariant: { control: "select", options: BUTTON_VARIANTS },
  },
  render: show("nexa-toolbar", { imports, inside, after, more }),
};
export default meta;
type Story = StoryObj;

/** Tab goes to the toolbar once. The arrow keys go through it. */
export const Default: Story = {};
/** What doesn't fit goes behind the three dots. */
export const LittleRoom: Story = {
  args: { overflow: "more" },
  render: show("nexa-toolbar", { imports, inside, after, more, around: "width: 340px; max-width: 100%" }),
};
export const Vertical: Story = {
  args: { orientation: "vertical", fit: true, variant: "elevated" },
  render: show("nexa-toolbar", {
    imports,
    more,
    inside:
      "<button nexaButton>Select</button><button nexaButton>Draw</button><nexa-toolbar-separator /><button nexaButton>Text</button>",
  }),
};
