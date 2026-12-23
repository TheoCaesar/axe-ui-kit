import { COLOR_FORMATS, INPUT_SIZES, INPUT_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ColorPanel } from "./color-panel";
import { ColorPicker } from "./color-picker";

const swatches = [
  { color: "#4f46e5", label: "Indigo" },
  { color: "#0284c7", label: "Blue" },
  { color: "#16a34a", label: "Green" },
  { color: "#f59e0b", label: "Amber" },
  { color: "#dc2626", label: "Red" },
  { color: "#ffffff", label: "White" },
  { color: "#0f172a", label: "Night" },
];

const meta = {
  title: "Components/ColorPicker",
  component: ColorPicker,
  args: {
    label: "Brand colour",
    helperText: "Type a colour or pick one.",
    errorText: "Choose a colour first.",
    defaultValue: "#4f46e5",
    format: "hex",
    alpha: false,
    variant: "outline",
    size: "md",
    clearable: false,
    disabled: false,
    readOnly: false,
    required: false,
    invalid: false,
    fullWidth: false,
  },
  argTypes: {
    variant: { control: "inline-radio", options: INPUT_VARIANTS },
    size: { control: "inline-radio", options: INPUT_SIZES },
    format: { control: "inline-radio", options: COLOR_FORMATS },
  },
} satisfies Meta<typeof ColorPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Outline: Story = {};
export const Filled: Story = { args: { variant: "filled" } };
export const Underline: Story = { args: { variant: "underline" } };
export const Empty: Story = { args: { defaultValue: null, placeholder: "#4f46e5", clearable: true } };
export const Invalid: Story = { args: { defaultValue: null, invalid: true, required: true } };
export const Disabled: Story = { args: { disabled: true } };
export const Open: Story = { args: { defaultOpen: true, alpha: true, swatches, defaultValue: "#4f46e5b3" } };
export const OnlySwatches: Story = { args: { swatches, swatchesOnly: true, defaultOpen: true } };
export const Panel: Story = { render: () => <ColorPanel defaultValue="#16a34a" swatches={swatches} alpha /> };
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 16, justifyItems: "start" }}>
      {INPUT_SIZES.map((size) => (
        <ColorPicker key={size} {...args} size={size} label={`Size ${size}`} helperText={undefined} />
      ))}
    </div>
  ),
};
