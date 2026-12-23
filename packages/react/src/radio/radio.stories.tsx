import type { Meta, StoryObj } from "@storybook/react-vite";
import { RADIO_ORIENTATIONS, RADIO_SIZES, RADIO_VARIANTS } from "@nexa-ui/core";
import { useState } from "react";
import { Radio, RadioGroup } from "./radio";

const meta = {
  title: "Components/RadioGroup",
  component: RadioGroup,
  args: { label: "Shipping", defaultValue: "standard" },
  argTypes: {
    variant: { control: "select", options: RADIO_VARIANTS },
    size: { control: "select", options: RADIO_SIZES },
    orientation: { control: "inline-radio", options: RADIO_ORIENTATIONS },
    labelPosition: { control: "inline-radio", options: ["end", "start"] },
  },
  render: (args) => (
    <RadioGroup {...args}>
      <Radio value="standard">Standard</Radio>
      <Radio value="express">Express</Radio>
      <Radio value="pickup">Pick up in store</Radio>
    </RadioGroup>
  ),
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Outline: Story = { args: { variant: "outline" } };
export const Horizontal: Story = { args: { orientation: "horizontal" } };
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 24 }}>
      {RADIO_SIZES.map((size) => (
        <RadioGroup key={size} {...args} size={size} label={`Size ${size}`} orientation="horizontal">
          <Radio value="standard">Standard</Radio>
          <Radio value="express">Express</Radio>
        </RadioGroup>
      ))}
    </div>
  ),
};
export const LabelStart: Story = { args: { labelPosition: "start" } };
export const WithDescriptions: Story = {
  render: (args) => (
    <RadioGroup {...args}>
      <Radio value="standard" description="3–5 business days, free">
        Standard
      </Radio>
      <Radio value="express" description="1–2 business days, $9">
        Express
      </Radio>
      <Radio value="overnight" description="Not available for this address" disabled>
        Overnight
      </Radio>
    </RadioGroup>
  ),
};
export const WithHelperText: Story = { args: { helperText: "We ship Monday to Friday." } };
export const Invalid: Story = {
  args: { invalid: true, required: true, defaultValue: null, errorText: "Choose a shipping method." },
};
export const Disabled: Story = { args: { disabled: true } };
export const ReadOnly: Story = { args: { readOnly: true } };

function ControlledDemo() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <RadioGroup label="Theme" value={value} onValueChange={setValue} orientation="horizontal">
        <Radio value="light">Light</Radio>
        <Radio value="dark">Dark</Radio>
        <Radio value="system">System</Radio>
      </RadioGroup>
      <span>Selected: {value ?? "nothing yet"}</span>
    </div>
  );
}

export const Controlled: Story = { render: () => <ControlledDemo /> };
