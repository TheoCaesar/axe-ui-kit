import { INPUT_SIZES, RATING_COLORS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Rating } from "./rating";

const names = ["Very bad", "Bad", "Fine", "Good", "Very good"];

const meta = {
  title: "Components/Rating",
  component: Rating,
  args: {
    label: "Your rating",
    errorText: "Give at least one star.",
    defaultValue: 3,
    max: 5,
    size: "md",
    color: "warning",
    allowHalf: false,
    clearable: false,
    showLabel: false,
    disabled: false,
    readOnly: false,
    required: false,
    invalid: false,
  },
  argTypes: {
    size: { control: "inline-radio", options: INPUT_SIZES },
    color: { control: "select", options: RATING_COLORS },
  },
} satisfies Meta<typeof Rating>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Halves: Story = { args: { allowHalf: true, defaultValue: 2.5, showLabel: true } };
export const Average: Story = {
  args: { label: undefined, readOnly: true, defaultValue: 4.3, showLabel: true },
};
export const Names: Story = {
  args: { showLabel: true, clearable: true, getLabel: (value) => names[value - 1] ?? "" },
};
export const Invalid: Story = { args: { invalid: true, required: true, defaultValue: null } };
export const Disabled: Story = { args: { disabled: true } };
export const Hearts: Story = {
  args: { icon: "♥", emptyIcon: "♡", color: "danger", label: "How much do you like it?" },
};
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 16 }}>
      {INPUT_SIZES.map((size) => (
        <Rating key={size} {...args} size={size} label={`Size ${size}`} />
      ))}
    </div>
  ),
};
export const Colors: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 16 }}>
      {RATING_COLORS.map((color) => (
        <Rating key={color} {...args} color={color} label={color} />
      ))}
    </div>
  ),
};
