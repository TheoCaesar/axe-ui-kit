import { RADIO_ORIENTATIONS, RADIO_SIZES, RADIO_VARIANTS } from "@axe-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { AXE_RADIO } from "./radio";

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
    moduleMetadata: { imports: [AXE_RADIO] },
    template: `<axe-radio-group [label]="label" [(value)]="value" [variant]="variant" [size]="size"
      [orientation]="orientation" [labelPosition]="labelPosition" [disabled]="disabled" [readOnly]="readOnly"
      [invalid]="invalid" [helperText]="helperText" [errorText]="errorText">
      <axe-radio value="standard">Standard</axe-radio>
      <axe-radio value="express">Express</axe-radio>
      <axe-radio value="pickup">Pick up in store</axe-radio>
    </axe-radio-group>`,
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
    moduleMetadata: { imports: [AXE_RADIO] },
    template: `<axe-radio-group label="Shipping" value="standard">
      <axe-radio value="standard" description="3–5 business days, free">Standard</axe-radio>
      <axe-radio value="express" description="1–2 business days, $9">Express</axe-radio>
      <axe-radio value="overnight" description="Not available for this address" disabled>Overnight</axe-radio>
    </axe-radio-group>`,
  }),
};

export const ReactiveForm: Story = {
  render: () => ({
    props: { control: new FormControl<string | null>(null, { validators: [Validators.required] }) },
    moduleMetadata: { imports: [AXE_RADIO, ReactiveFormsModule] },
    template: `<axe-radio-group label="Theme" [formControl]="control" errorText="Pick a theme." orientation="horizontal">
      <axe-radio value="light">Light</axe-radio>
      <axe-radio value="dark">Dark</axe-radio>
      <axe-radio value="system">System</axe-radio>
    </axe-radio-group>
    <p>value: {{ control.value }}, status: {{ control.status }}</p>`,
  }),
};
