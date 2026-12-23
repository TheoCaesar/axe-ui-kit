import { INPUT_SIZES, INPUT_VARIANTS, NUMBER_INPUT_BUTTONS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { NumberInput } from "./number-input";

const meta = {
  title: "Components/NumberInput",
  component: NumberInput,
  args: {
    label: "Guests",
    helperText: "Between 1 and 12.",
    errorText: "Too many guests.",
    defaultValue: 2,
    min: 1,
    max: 12,
    step: 1,
    variant: "outline",
    size: "md",
    buttons: "stacked",
    stepOnWheel: false,
    disabled: false,
    readOnly: false,
    required: false,
    invalid: false,
    fullWidth: false,
  },
  argTypes: {
    variant: { control: "inline-radio", options: INPUT_VARIANTS },
    size: { control: "inline-radio", options: INPUT_SIZES },
    buttons: { control: "inline-radio", options: NUMBER_INPUT_BUTTONS },
  },
} satisfies Meta<typeof NumberInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Stacked: Story = {};
export const Sides: Story = { args: { buttons: "sides" } };
export const NoButtons: Story = { args: { buttons: "none" } };
export const Filled: Story = { args: { variant: "filled" } };
export const Underline: Story = { args: { variant: "underline", buttons: "sides" } };
export const Invalid: Story = { args: { invalid: true, defaultValue: 12 } };
export const Disabled: Story = { args: { disabled: true } };
export const ReadOnly: Story = { args: { readOnly: true } };
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 16, justifyItems: "start" }}>
      {INPUT_SIZES.map((size) => (
        <NumberInput key={size} {...args} size={size} label={`Size ${size}`} helperText={undefined} />
      ))}
    </div>
  ),
};
export const Formats: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 16, justifyItems: "start" }}>
      <NumberInput
        label="Price"
        locale="nl-NL"
        format={{ style: "currency", currency: "EUR" }}
        defaultValue={1250.5}
        step={0.5}
      />
      <NumberInput
        label="Discount"
        format={{ style: "percent" }}
        defaultValue={0.15}
        step={0.05}
        min={0}
        max={1}
      />
      <NumberInput label="Weight" suffix="kg" precision={1} step={0.1} defaultValue={72.5} />
    </div>
  ),
};
