import { BUTTON_COLORS, BUTTON_GROUP_ORIENTATIONS, BUTTON_SIZES, BUTTON_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../button/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../menu/menu";
import { PathIcon } from "../utils/icon";
import { ButtonGroup, ButtonGroupText } from "./button-group";

const meta = {
  title: "Components/Button Group",
  component: ButtonGroup,
  args: { "aria-label": "Document", variant: "secondary", size: "md", attached: true },
  argTypes: {
    variant: { control: "inline-radio", options: BUTTON_VARIANTS },
    color: { control: "select", options: BUTTON_COLORS },
    size: { control: "inline-radio", options: BUTTON_SIZES },
    orientation: { control: "inline-radio", options: BUTTON_GROUP_ORIENTATIONS },
  },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button>Edit</Button>
      <Button>Copy</Button>
      <Button>Share</Button>
    </ButtonGroup>
  ),
} satisfies Meta<typeof ButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {};
export const Vertical: Story = { args: { orientation: "vertical" } };
export const WithSpace: Story = { args: { attached: false } };
export const FullWidth: Story = { args: { fullWidth: true }, parameters: { layout: "padded" } };
export const Disabled: Story = { args: { disabled: true } };

export const Looks: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 16, justifyItems: "start" }}>
      {BUTTON_VARIANTS.map((variant) => (
        <ButtonGroup {...args} key={variant} variant={variant}>
          <Button>Edit</Button>
          <Button>Copy</Button>
          <Button>Share</Button>
        </ButtonGroup>
      ))}
      {BUTTON_SIZES.map((size) => (
        <ButtonGroup {...args} key={size} size={size} variant="ghost">
          <Button>Edit</Button>
          <Button>Copy</Button>
          <Button>Share</Button>
        </ButtonGroup>
      ))}
    </div>
  ),
};

/** The main action, and a menu with the others. */
export const SplitButton: Story = {
  args: { "aria-label": "Save", variant: "primary" },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button>Save</Button>
      <Menu>
        <MenuTrigger asChild>
          <Button iconOnly aria-label="More ways to save">
            <PathIcon d="m6 9 6 6 6-6" />
          </Button>
        </MenuTrigger>
        <MenuContent placement="bottom-end">
          <MenuItem>Save as a copy</MenuItem>
          <MenuItem>Save as a template</MenuItem>
        </MenuContent>
      </Menu>
    </ButtonGroup>
  ),
};

export const WithText: Story = {
  args: { "aria-label": "Zoom", variant: "ghost" },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button iconOnly aria-label="Zoom out">
        <PathIcon d="M5 12h14" />
      </Button>
      <ButtonGroupText>100%</ButtonGroupText>
      <Button iconOnly aria-label="Zoom in">
        <PathIcon d="M12 5v14M5 12h14" />
      </Button>
    </ButtonGroup>
  ),
};

export const RightToLeft: Story = {
  decorators: [
    (Story) => (
      <div dir="rtl">
        <Story />
      </div>
    ),
  ],
};
