import {
  BUTTON_VARIANTS,
  SURFACE_VARIANTS,
  TOOLBAR_ORIENTATIONS,
  TOOLBAR_OVERFLOWS,
  TOOLBAR_SIZES,
} from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../button/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../menu/menu";
import { ToggleGroup, ToggleGroupItem } from "../toggle-group/toggle-group";
import { Toolbar, ToolbarGroup, ToolbarSeparator, ToolbarSpacer, ToolbarText } from "./toolbar";

const content = (
  <>
    <ToolbarGroup aria-label="History">
      <Button>Undo</Button>
      <Button disabled>Redo</Button>
    </ToolbarGroup>
    <ToolbarSeparator />
    <ToggleGroup selection="multiple" aria-label="Style" defaultValue={["bold"]}>
      <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
      <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
    </ToggleGroup>
    <ToolbarSeparator />
    <Menu>
      <MenuTrigger asChild>
        <Button>Insert</Button>
      </MenuTrigger>
      <MenuContent>
        <MenuItem>Picture</MenuItem>
        <MenuItem>Table</MenuItem>
      </MenuContent>
    </Menu>
    <ToolbarSpacer />
    <ToolbarText>Saved</ToolbarText>
    <Button variant="primary">Publish</Button>
  </>
);

const meta = {
  title: "Components/Toolbar",
  parameters: { layout: "padded" },
  component: Toolbar,
  args: {
    "aria-label": "Text",
    size: "md",
    orientation: "horizontal",
    overflow: "wrap",
    variant: "filled",
    buttonVariant: "ghost",
    bordered: false,
    fit: false,
    children: content,
  },
  argTypes: {
    size: { control: "inline-radio", options: TOOLBAR_SIZES },
    orientation: { control: "inline-radio", options: TOOLBAR_ORIENTATIONS },
    overflow: { control: "inline-radio", options: TOOLBAR_OVERFLOWS },
    variant: { control: "select", options: SURFACE_VARIANTS },
    buttonVariant: { control: "select", options: BUTTON_VARIANTS },
    children: { control: false },
  },
} satisfies Meta<typeof Toolbar>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Tab goes to the toolbar once. The arrow keys go through it. */
export const Default: Story = {};
/** What doesn't fit goes behind the three dots. */
export const LittleRoom: Story = {
  args: { overflow: "more" },
  render: (args) => (
    <div style={{ width: 340, maxWidth: "100%" }}>
      <Toolbar {...args} />
    </div>
  ),
};
export const Vertical: Story = {
  args: {
    orientation: "vertical",
    fit: true,
    variant: "elevated",
    children: (
      <>
        <Button>Select</Button>
        <Button>Draw</Button>
        <ToolbarSeparator />
        <Button>Text</Button>
      </>
    ),
  },
};
