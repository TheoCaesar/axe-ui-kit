import { CODE_INPUT_TYPES, CODE_INPUT_VARIANTS, INPUT_SIZES } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaCodeInput } from "./code-input";

type Args = {
  label: string;
  helperText: string;
  errorText: string;
  value: string;
  length: number;
  type: (typeof CODE_INPUT_TYPES)[number];
  variant: (typeof CODE_INPUT_VARIANTS)[number];
  size: (typeof INPUT_SIZES)[number];
  groupSize: number;
  attached: boolean;
  mask: boolean;
  uppercase: boolean;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  invalid: boolean;
};

const meta: Meta<Args> = {
  title: "Components/CodeInput",
  args: {
    label: "Code",
    helperText: "We sent it to your phone.",
    errorText: "That is not the right code.",
    value: "",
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
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaCodeInput] },
    template: `<nexa-code-input [label]="label" [helperText]="helperText" [errorText]="errorText" [value]="value" [length]="length" [type]="type" [variant]="variant" [size]="size" [groupSize]="groupSize" [attached]="attached" [mask]="mask" [uppercase]="uppercase" [disabled]="disabled" [readOnly]="readOnly" [required]="required" [invalid]="invalid" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Outline: Story = {};
export const Filled: Story = { args: { variant: "filled", value: "123" } };
export const Underline: Story = { args: { variant: "underline", value: "123" } };
export const Grouped: Story = { args: { groupSize: 3, value: "1234" } };
export const Attached: Story = { args: { attached: true, groupSize: 3, value: "123456" } };
export const Masked: Story = { args: { mask: true, length: 4, value: "123" } };
export const Letters: Story = {
  args: { type: "alphanumeric", uppercase: true, length: 5, value: "ab1", label: "Voucher", helperText: "" },
};
export const Invalid: Story = { args: { invalid: true, value: "123456" } };
export const Disabled: Story = { args: { disabled: true, value: "12" } };
export const Sizes: Story = {
  render: (args) => ({
    props: { ...args, sizes: INPUT_SIZES },
    moduleMetadata: { imports: [NexaCodeInput] },
    template: `<div style="display: grid; gap: 16px; justify-items: start">
      @for (one of sizes; track one) {
        <nexa-code-input [errorText]="errorText" [value]="value" [length]="length" [type]="type" [variant]="variant" [groupSize]="groupSize" [attached]="attached" [mask]="mask" [uppercase]="uppercase" [disabled]="disabled" [readOnly]="readOnly" [required]="required" [invalid]="invalid" [size]="one" [label]="'Size ' + one" />
      }
    </div>`,
  }),
};
