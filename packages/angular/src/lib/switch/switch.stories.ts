import { SWITCH_COLORS, SWITCH_SIZES } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { NexaSwitch } from "./switch";

type Args = {
  label: string;
  checked: boolean;
  size: (typeof SWITCH_SIZES)[number];
  color: (typeof SWITCH_COLORS)[number];
  labelPosition: "end" | "start";
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
  loading: boolean;
  showIcons: boolean;
  helperText: string;
  errorText: string;
};

const meta: Meta<Args> = {
  title: "Components/Switch",
  args: {
    label: "Airplane mode",
    checked: false,
    size: "md",
    color: "primary",
    labelPosition: "end",
    disabled: false,
    readOnly: false,
    invalid: false,
    loading: false,
    showIcons: false,
    helperText: "",
    errorText: "",
  },
  argTypes: {
    size: { control: "select", options: SWITCH_SIZES },
    color: { control: "select", options: SWITCH_COLORS },
    labelPosition: { control: "inline-radio", options: ["end", "start"] },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaSwitch] },
    template: `<nexa-switch [(checked)]="checked" [size]="size" [color]="color" [labelPosition]="labelPosition"
      [disabled]="disabled" [readOnly]="readOnly" [invalid]="invalid" [loading]="loading" [showIcons]="showIcons"
      [helperText]="helperText" [errorText]="errorText">{{ label }}</nexa-switch>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Checked: Story = { args: { checked: true } };
export const WithIcons: Story = { args: { showIcons: true, checked: true } };
export const Colors: Story = {
  render: () => ({
    props: { colors: SWITCH_COLORS },
    moduleMetadata: { imports: [NexaSwitch] },
    template: `<div style="display: grid; gap: 12px">
      @for (c of colors; track c) { <nexa-switch [color]="c" [checked]="true">{{ c }}</nexa-switch> }
    </div>`,
  }),
};
export const Sizes: Story = {
  render: () => ({
    props: { sizes: SWITCH_SIZES },
    moduleMetadata: { imports: [NexaSwitch] },
    template: `<div style="display: grid; gap: 12px">
      @for (s of sizes; track s) { <nexa-switch [size]="s" [checked]="true">Size {{ s }}</nexa-switch> }
    </div>`,
  }),
};
export const LabelStart: Story = { args: { labelPosition: "start" } };
export const WithHelperText: Story = { args: { helperText: "Turns off calls, messages and Wi-Fi." } };
export const Invalid: Story = {
  args: { invalid: true, label: "Accept the terms", errorText: "This is required." },
};
export const Disabled: Story = { args: { disabled: true, checked: true } };
export const ReadOnly: Story = { args: { readOnly: true, checked: true } };
export const Loading: Story = { args: { loading: true, checked: true } };

export const ReactiveForm: Story = {
  render: () => ({
    props: { control: new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] }) },
    moduleMetadata: { imports: [NexaSwitch, ReactiveFormsModule] },
    template: `<nexa-switch [formControl]="control" errorText="You must accept the terms.">I accept the terms</nexa-switch>
      <p>value: {{ control.value }}, status: {{ control.status }}</p>`,
  }),
};
