import { COLOR_FORMATS, INPUT_SIZES, INPUT_VARIANTS, type ColorSwatch } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaColorPanel, NexaColorPicker } from "./color-picker";

type Args = {
  label: string;
  helperText: string;
  errorText: string;
  placeholder: string;
  value: string | null;
  format: (typeof COLOR_FORMATS)[number];
  alpha: boolean;
  swatches: ColorSwatch[];
  swatchesOnly: boolean;
  variant: (typeof INPUT_VARIANTS)[number];
  size: (typeof INPUT_SIZES)[number];
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  invalid: boolean;
  fullWidth: boolean;
  clearable: boolean;
  open: boolean;
};

const swatches: ColorSwatch[] = [
  { color: "#4f46e5", label: "Indigo" },
  { color: "#0284c7", label: "Blue" },
  { color: "#16a34a", label: "Green" },
  { color: "#f59e0b", label: "Amber" },
  { color: "#dc2626", label: "Red" },
  { color: "#ffffff", label: "White" },
  { color: "#0f172a", label: "Night" },
];

const meta: Meta<Args> = {
  title: "Components/ColorPicker",
  args: {
    label: "Brand colour",
    helperText: "Type a colour or pick one.",
    errorText: "Choose a colour first.",
    placeholder: "#4f46e5",
    value: "#4f46e5",
    format: "hex",
    alpha: false,
    swatches: [],
    swatchesOnly: false,
    variant: "outline",
    size: "md",
    disabled: false,
    readOnly: false,
    required: false,
    invalid: false,
    fullWidth: false,
    clearable: false,
    open: false,
  },
  argTypes: {
    variant: { control: "inline-radio", options: INPUT_VARIANTS },
    size: { control: "inline-radio", options: INPUT_SIZES },
    format: { control: "inline-radio", options: COLOR_FORMATS },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaColorPicker] },
    template: `<nexa-color-picker [label]="label" [helperText]="helperText" [errorText]="errorText" [placeholder]="placeholder" [value]="value" [format]="format" [alpha]="alpha" [swatches]="swatches" [swatchesOnly]="swatchesOnly" [variant]="variant" [size]="size" [disabled]="disabled" [readOnly]="readOnly" [required]="required" [invalid]="invalid" [fullWidth]="fullWidth" [clearable]="clearable" [open]="open" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Outline: Story = {};
export const Filled: Story = { args: { variant: "filled" } };
export const Underline: Story = { args: { variant: "underline" } };
export const Empty: Story = { args: { value: null, clearable: true } };
export const Invalid: Story = { args: { value: null, invalid: true, required: true } };
export const Disabled: Story = { args: { disabled: true } };
export const Open: Story = { args: { open: true, alpha: true, swatches, value: "#4f46e5b3" } };
export const OnlySwatches: Story = { args: { swatches, swatchesOnly: true, open: true } };
export const Panel: Story = {
  render: () => ({
    props: { swatches },
    moduleMetadata: { imports: [NexaColorPicker, NexaColorPanel] },
    template: `<nexa-color-panel value="#16a34a" alpha [swatches]="swatches" />`,
  }),
};
export const Sizes: Story = {
  render: (args) => ({
    props: { ...args, sizes: INPUT_SIZES },
    moduleMetadata: { imports: [NexaColorPicker] },
    template: `<div style="display: grid; gap: 16px; justify-items: start">
      @for (one of sizes; track one) {
        <nexa-color-picker [errorText]="errorText" [placeholder]="placeholder" [value]="value" [format]="format" [alpha]="alpha" [swatches]="swatches" [swatchesOnly]="swatchesOnly" [variant]="variant" [disabled]="disabled" [readOnly]="readOnly" [required]="required" [invalid]="invalid" [fullWidth]="fullWidth" [clearable]="clearable" [open]="open" [size]="one" [label]="'Size ' + one" />
      }
    </div>`,
  }),
};
