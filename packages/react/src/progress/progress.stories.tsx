import type { Meta, StoryObj } from "@storybook/react-vite";
import { PROGRESS_COLORS, PROGRESS_SIZES, PROGRESS_VALUE_POSITIONS } from "@nexa-ui/core";
import { useEffect, useState } from "react";
import { CircularProgress, Progress } from "./progress";

const meta = {
  title: "Components/Progress",
  component: Progress,
  args: { label: "Uploading", value: 40, showValue: true },
  argTypes: {
    size: { control: "select", options: PROGRESS_SIZES },
    color: { control: "select", options: PROGRESS_COLORS },
    valuePosition: { control: "select", options: PROGRESS_VALUE_POSITIONS },
    value: { control: { type: "range", min: 0, max: 100 } },
  },
  // The bar fills its container; "padded" gives it the page width.
  parameters: { layout: "padded" },
} satisfies Meta<typeof Progress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Indeterminate: Story = { args: { value: null, label: "Loading", showValue: false } };
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 16 }}>
      {PROGRESS_SIZES.map((size) => (
        <Progress key={size} {...args} size={size} label={`Size ${size}`} />
      ))}
    </div>
  ),
};
export const Colors: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 16 }}>
      {PROGRESS_COLORS.map((color) => (
        <Progress key={color} {...args} color={color} label={color} />
      ))}
    </div>
  ),
};
export const StripedAndAnimated: Story = { args: { striped: true, animated: true, size: "lg" } };
/** The lighter bar is how much has downloaded; the solid bar how much has played. */
export const Buffer: Story = { args: { label: "Video", value: 30, buffer: 65 } };
export const CustomValueText: Story = {
  args: { label: "Copying", value: 3, max: 12, formatValue: (_: number, v: number) => `${v} of 12 files` },
};

/** The number at the end, below, or in a label that moves along with the bar. */
export const ValuePositions: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 32 }}>
      {PROGRESS_VALUE_POSITIONS.map((position) => (
        <Progress key={position} {...args} valuePosition={position} label={position} />
      ))}
    </div>
  ),
};

export const Circular: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
      {PROGRESS_SIZES.map((size) => (
        <CircularProgress
          key={size}
          size={size}
          value={72}
          showValue={size === "lg"}
          aria-label="Storage used"
        />
      ))}
      <CircularProgress aria-label="Loading" />
      <CircularProgress aria-label="Loading" size="lg" color="success" />
    </div>
  ),
};

/** The number, colour and range in the controls work here too. */
export const HalfCircle: Story = {
  args: { value: 72 },
  render: ({ value, color, min, max, showValue, formatValue }) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 32, alignItems: "end" }}>
      {PROGRESS_SIZES.map((size) => (
        <CircularProgress
          key={size}
          shape="half"
          {...{ size, value, color, min, max, showValue, formatValue }}
          aria-label="Storage used"
        />
      ))}
      <CircularProgress shape="half" aria-label="Loading" />
    </div>
  ),
};

function LiveDemo() {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setValue((v) => (v >= 100 ? 0 : v + 5)), 300);
    return () => clearInterval(timer);
  }, []);
  return (
    <div style={{ display: "grid", gap: 16, justifyItems: "center" }}>
      <Progress label="Installing" value={value} showValue />
      <CircularProgress value={value} showValue size="lg" aria-label="Installing" />
    </div>
  );
}

export const Live: Story = { render: () => <LiveDemo /> };
