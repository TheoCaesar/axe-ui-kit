import type { Meta, StoryObj } from "@storybook/react-vite";
import { SPINNER_COLORS, SPINNER_SIZES, SPINNER_SPEEDS, SPINNER_THICKNESSES } from "@nexa-ui/core";
import { Spinner } from "./spinner";

const meta = {
  title: "Components/Spinner",
  component: Spinner,
  argTypes: {
    size: { control: "select", options: SPINNER_SIZES },
    color: { control: "select", options: SPINNER_COLORS },
    thickness: { control: "inline-radio", options: SPINNER_THICKNESSES },
    speed: { control: "inline-radio", options: SPINNER_SPEEDS },
  },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
      {SPINNER_SIZES.map((size) => (
        <Spinner key={size} {...args} size={size} />
      ))}
    </div>
  ),
};
export const Colors: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
      {SPINNER_COLORS.map((color) => (
        <Spinner key={color} {...args} color={color} />
      ))}
    </div>
  ),
};
export const Thickness: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
      {SPINNER_THICKNESSES.map((thickness) => (
        <Spinner key={thickness} {...args} size="xl" thickness={thickness} />
      ))}
    </div>
  ),
};
export const Slow: Story = { args: { speed: "slow" } };
/** `color="current"` follows the text colour around it. */
export const InheritsTextColor: Story = {
  render: () => (
    <p style={{ color: "var(--nexa-color-danger)", display: "flex", gap: 8, alignItems: "center" }}>
      <Spinner size="sm" color="current" label="Deleting" /> Deleting…
    </p>
  ),
};
