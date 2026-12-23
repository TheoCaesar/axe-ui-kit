import { RADIO_ORIENTATIONS, RADIO_SIZES, RADIO_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { NEXA_RADIO } from "./radio";

type Args = {
  label: string;
  value: string | null;
  variant: (typeof RADIO_VARIANTS)[number];
  size: (typeof RADIO_SIZES)[number];
  orientation: (typeof RADIO_ORIENTATIONS)[number];
  labelPosition: "end" | "start";
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
  helperText: string;
  errorText: string;
};

const meta: Meta<Args> = {
  title: "Components/RadioGroup",
  args: {
    label: "Shipping",
    value: "standard",
    variant: "solid",
    size: "md",
    orientation: "vertical",
    labelPosition: "end",
    disabled: false,
    readOnly: false,
    invalid: false,
    helperText: "",
    errorText: "",
  },
  argTypes: {
    variant: { control: "select", options: RADIO_VARIANTS },
    size: { control: "select", options: RADIO_SIZES },
    orientation: { control: "inline-radio", options: RADIO_ORIENTATIONS },
    labelPosition: { control: "inline-radio", options: ["end", "start"] },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NEXA_RADIO] },
    template: `<nexa-radio-group [label]="label" [(value)]="value" [variant]="variant" [size]="size"
      [orientation]="orientation" [labelPosition]="labelPosition" [disabled]="disabled" [readOnly]="readOnly"
      [invalid]="invalid" [helperText]="helperText" [errorText]="errorText">
      <nexa-radio value="standard">Standard</nexa-radio>
      <nexa-radio value="express">Express</nexa-radio>
      <nexa-radio value="pickup">Pick up in store</nexa-radio>
    </nexa-radio-group>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Outline: Story = { args: { variant: "outline" } };
export const Horizontal: Story = { args: { orientation: "horizontal" } };
export const Large: Story = { args: { size: "lg" } };
export const LabelStart: Story = { args: { labelPosition: "start" } };
export const WithHelperText: Story = { args: { helperText: "We ship Monday to Friday." } };
export const Invalid: Story = {
  args: { invalid: true, value: null, errorText: "Choose a shipping method." },
};
export const Disabled: Story = { args: { disabled: true } };
export const ReadOnly: Story = { args: { readOnly: true } };

export const WithDescriptions: Story = {
  render: () => ({
    moduleMetadata: { imports: [NEXA_RADIO] },
    template: `<nexa-radio-group label="Shipping" value="standard">
      <nexa-radio value="standard" description="3–5 business days, free">Standard</nexa-radio>
      <nexa-radio value="express" description="1–2 business days, $9">Express</nexa-radio>
      <nexa-radio value="overnight" description="Not available for this address" disabled>Overnight</nexa-radio>
    </nexa-radio-group>`,
  }),
};

export const ReactiveForm: Story = {
  render: () => ({
    props: { control: new FormControl<string | null>(null, { validators: [Validators.required] }) },
    moduleMetadata: { imports: [NEXA_RADIO, ReactiveFormsModule] },
    template: `<nexa-radio-group label="Theme" [formControl]="control" errorText="Pick a theme." orientation="horizontal">
      <nexa-radio value="light">Light</nexa-radio>
      <nexa-radio value="dark">Dark</nexa-radio>
      <nexa-radio value="system">System</nexa-radio>
    </nexa-radio-group>
    <p>value: {{ control.value }}, status: {{ control.status }}</p>`,
  }),
};
