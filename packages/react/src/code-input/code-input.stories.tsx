import { CODE_INPUT_TYPES, CODE_INPUT_VARIANTS, INPUT_SIZES } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { CodeInput } from "./code-input";

const meta = {
  title: "Components/CodeInput",
  component: CodeInput,
  args: {
    label: "Code",
    helperText: "We sent it to your phone.",
    errorText: "That is not the right code.",
    length: 6,
    type: "numeric",
    variant: "outline",
    size: "md",
    groupSize: 0,
    attached: false,
    mask: false,
    uppercase: false,
    disabled: false,
    readOnly: false,
    required: false,
    invalid: false,
  },
  argTypes: {
    type: { control: "inline-radio", options: CODE_INPUT_TYPES },
    variant: { control: "inline-radio", options: CODE_INPUT_VARIANTS },
    size: { control: "inline-radio", options: INPUT_SIZES },
  },
} satisfies Meta<typeof CodeInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Outline: Story = {};
export const Filled: Story = { args: { variant: "filled", defaultValue: "123" } };
export const Underline: Story = { args: { variant: "underline", defaultValue: "123" } };
export const Grouped: Story = { args: { groupSize: 3, defaultValue: "1234" } };
export const Attached: Story = { args: { attached: true, groupSize: 3, defaultValue: "123456" } };
export const Masked: Story = { args: { mask: true, length: 4, defaultValue: "123" } };
export const Letters: Story = {
  args: {
    type: "alphanumeric",
    uppercase: true,
    length: 5,
    defaultValue: "ab1",
    label: "Voucher",
    helperText: undefined,
  },
};
export const Invalid: Story = { args: { invalid: true, defaultValue: "123456" } };
export const Disabled: Story = { args: { disabled: true, defaultValue: "12" } };
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 16 }}>
      {INPUT_SIZES.map((size) => (
        <CodeInput key={size} {...args} size={size} label={`Size ${size}`} length={4} defaultValue="12" />
      ))}
    </div>
  ),
};

function Verify() {
  const [code, setCode] = useState("");
  const [state, setState] = useState<"" | "right" | "wrong">("");
  return (
    <CodeInput
      label="Try 1234"
      length={4}
      value={code}
      onValueChange={(next) => {
        setCode(next);
        setState("");
      }}
      onComplete={(next) => setState(next === "1234" ? "right" : "wrong")}
      invalid={state === "wrong"}
      errorText="That is not the right code."
      helperText={state === "right" ? "Right!" : "It is checked as soon as it is complete."}
    />
  );
}
export const CheckWhenComplete: Story = { render: () => <Verify /> };
