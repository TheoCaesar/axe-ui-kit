import { INPUT_SIZES, INPUT_VARIANTS, NUMBER_INPUT_BUTTONS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaNumberInput } from "./number-input";

type Args = {
  label: string;
  helperText: string;
  errorText: string;
  value: number;
  min: number;
  max: number;
  step: number;
  variant: (typeof INPUT_VARIANTS)[number];
  size: (typeof INPUT_SIZES)[number];
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  invalid: boolean;
  fullWidth: boolean;
  buttons: (typeof NUMBER_INPUT_BUTTONS)[number];
  stepOnWheel: boolean;
};

const meta: Meta<Args> = {
  title: "Components/NumberInput",
  args: {
    label: "Guests",
    helperText: "Between 1 and 12.",
    errorText: "Too many guests.",
    value: 2,
    min: 1,
    max: 12,
    step: 1,
    variant: "outline",
    size: "md",
    disabled: false,
    readOnly: false,
    required: false,
    invalid: false,
    fullWidth: false,
    buttons: "stacked",
    stepOnWheel: false,
  },
  argTypes: {
    variant: { control: "inline-radio", options: INPUT_VARIANTS },
    size: { control: "inline-radio", options: INPUT_SIZES },
    buttons: { control: "inline-radio", options: NUMBER_INPUT_BUTTONS },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaNumberInput] },
    template: `<nexa-number-input [label]="label" [helperText]="helperText" [errorText]="errorText" [value]="value" [min]="min" [max]="max" [step]="step" [variant]="variant" [size]="size" [disabled]="disabled" [readOnly]="readOnly" [required]="required" [invalid]="invalid" [fullWidth]="fullWidth" [buttons]="buttons" [stepOnWheel]="stepOnWheel" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Stacked: Story = {};
export const Sides: Story = { args: { buttons: "sides" } };
export const NoButtons: Story = { args: { buttons: "none" } };
export const Filled: Story = { args: { variant: "filled" } };
export const Underline: Story = { args: { variant: "underline", buttons: "sides" } };
export const Invalid: Story = { args: { invalid: true, value: 12 } };
export const Disabled: Story = { args: { disabled: true } };
export const ReadOnly: Story = { args: { readOnly: true } };
export const Formats: Story = {
  render: () => ({
    moduleMetadata: { imports: [NexaNumberInput] },
    template: `<div style="display: grid; gap: 16px; justify-items: start">
      <nexa-number-input label="Price" locale="nl-NL" [format]="{ style: 'currency', currency: 'EUR' }" [value]="1250.5" step="0.5" />
      <nexa-number-input label="Discount" [format]="{ style: 'percent' }" [value]="0.15" step="0.05" min="0" max="1" />
      <nexa-number-input label="Weight" precision="1" step="0.1" [value]="72.5"><span nexaSuffix>kg</span></nexa-number-input>
    </div>`,
  }),
};
export const Sizes: Story = {
  render: (args) => ({
    props: { ...args, sizes: INPUT_SIZES },
    moduleMetadata: { imports: [NexaNumberInput] },
    template: `<div style="display: grid; gap: 16px; justify-items: start">
      @for (one of sizes; track one) {
        <nexa-number-input [errorText]="errorText" [value]="value" [min]="min" [max]="max" [step]="step" [variant]="variant" [disabled]="disabled" [readOnly]="readOnly" [required]="required" [invalid]="invalid" [fullWidth]="fullWidth" [buttons]="buttons" [stepOnWheel]="stepOnWheel" [size]="one" [label]="'Size ' + one" />
      }
    </div>`,
  }),
};
