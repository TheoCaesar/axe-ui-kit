import type { Meta, StoryObj } from "@storybook/react-vite";
import { INPUT_SIZES, INPUT_VARIANTS } from "@nexa-ui/core";
import { useState } from "react";
import { Input, type InputProps } from "./input";

const meta = {
  title: "Components/Input",
  component: Input,
  args: { label: "Email", placeholder: "you@example.com", helperText: "We will never share it." },
  argTypes: {
    variant: { control: "select", options: INPUT_VARIANTS },
    size: { control: "select", options: INPUT_SIZES },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Outline: Story = {};
export const Filled: Story = { args: { variant: "filled" } };
export const Underline: Story = { args: { variant: "underline" } };
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 16 }}>
      {INPUT_SIZES.map((size) => (
        <Input key={size} {...args} size={size} label={`Size ${size}`} />
      ))}
    </div>
  ),
};
export const Invalid: Story = {
  args: { invalid: true, errorText: "Enter a valid email address.", defaultValue: "nope" },
};
export const Required: Story = { args: { required: true } };
export const Disabled: Story = { args: { disabled: true, defaultValue: "locked@example.com" } };
export const ReadOnly: Story = { args: { readOnly: true, defaultValue: "read@example.com" } };
export const Loading: Story = {
  args: { loading: true, label: "Username", helperText: "Checking availability…" },
};
export const PrefixAndSuffix: Story = {
  args: {
    label: "Website",
    prefix: "https://",
    suffix: ".com",
    placeholder: "my-site",
    helperText: undefined,
  },
};
export const Clearable: Story = {
  args: { label: "Search", clearable: true, defaultValue: "Escape clears me" },
};
export const CharacterCount: Story = {
  args: { label: "Bio", maxLength: 80, showCount: true, helperText: "Short is sweet." },
};
function ControlledInput(args: InputProps) {
  const [value, setValue] = useState("");
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <Input {...args} value={value} onValueChange={setValue} clearable />
      <small>Value: {JSON.stringify(value)}</small>
    </div>
  );
}

export const Controlled: Story = { render: (args) => <ControlledInput {...args} /> };
