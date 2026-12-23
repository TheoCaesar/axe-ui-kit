import type { Meta, StoryObj } from "@storybook/react-vite";
import { BUTTON_COLORS, BUTTON_SIZES, BUTTON_VARIANTS } from "@nexa-ui/core";
import { Tooltip } from "../tooltip/tooltip";
import { PathIcon } from "../utils/icon";
import { Button } from "./button";

const meta = {
  title: "Components/Button",
  component: Button,
  args: { children: "Button" },
  argTypes: {
    variant: { control: "select", options: BUTTON_VARIANTS },
    color: { control: "select", options: BUTTON_COLORS },
    size: { control: "select", options: BUTTON_SIZES },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
export const Secondary: Story = { args: { variant: "secondary" } };
export const Ghost: Story = { args: { variant: "ghost" } };
export const Danger: Story = { args: { variant: "danger" } };
export const Loading: Story = { args: { loading: true, children: "Saving" } };
export const Disabled: Story = { args: { disabled: true } };

const row = { display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" } as const;
const check = "M5 13l4 4L19 7";
const pencil = "M4 20h4L19 9l-4-4L4 16v4z";
const bin = "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13";

/** Colour says it faster, but not to everybody. The text has to be clear by itself. */
export const Colors: Story = {
  render: () => (
    <>
      {(["primary", "secondary", "ghost"] as const).map((variant) => (
        <div key={variant} style={row}>
          {BUTTON_COLORS.map((color) => (
            <Button key={color} variant={variant} color={color}>
              {color}
            </Button>
          ))}
        </div>
      ))}
    </>
  ),
};

export const WithIcon: Story = {
  render: () => (
    <div style={row}>
      {BUTTON_SIZES.map((size) => (
        <Button key={size} size={size} color="success">
          <PathIcon d={check} /> Approve
        </Button>
      ))}
    </div>
  ),
};

/** The tooltip is also the name for screen readers. */
export const IconOnly: Story = {
  render: () => (
    <>
      {BUTTON_SIZES.map((size) => (
        <div key={size} style={row}>
          <Tooltip content="Approve" relationship="label">
            <Button iconOnly size={size} color="success">
              <PathIcon d={check} />
            </Button>
          </Tooltip>
          <Tooltip content="Edit" relationship="label">
            <Button iconOnly size={size} variant="secondary">
              <PathIcon d={pencil} />
            </Button>
          </Tooltip>
          <Tooltip content="Delete" relationship="label">
            <Button iconOnly size={size} variant="ghost" color="danger">
              <PathIcon d={bin} />
            </Button>
          </Tooltip>
          <Button iconOnly loading size={size} aria-label="Saving">
            <PathIcon d={check} />
          </Button>
          <Button size={size}>As high as text</Button>
        </div>
      ))}
    </>
  ),
};
