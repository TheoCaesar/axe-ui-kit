import { INPUT_SIZES, INPUT_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { JsonPipe } from "@angular/common";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { NexaInput } from "./input";

type Args = {
  label: string;
  placeholder: string;
  helperText: string;
  errorText: string;
  variant: (typeof INPUT_VARIANTS)[number];
  size: (typeof INPUT_SIZES)[number];
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  invalid: boolean;
  loading: boolean;
  clearable: boolean;
  value: string;
};

const meta: Meta<Args> = {
  title: "Components/Input",
  args: {
    label: "Email",
    placeholder: "you@example.com",
    helperText: "We will never share it.",
    errorText: "Enter a valid email address.",
    variant: "outline",
    size: "md",
    disabled: false,
    readOnly: false,
    required: false,
    invalid: false,
    loading: false,
    clearable: false,
    value: "",
  },
  argTypes: {
    variant: { control: "select", options: INPUT_VARIANTS },
    size: { control: "select", options: INPUT_SIZES },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaInput] },
    template: `<nexa-input [label]="label" [placeholder]="placeholder" [helperText]="helperText" [errorText]="errorText"
      [variant]="variant" [size]="size" [disabled]="disabled" [readOnly]="readOnly" [required]="required"
      [invalid]="invalid" [loading]="loading" [clearable]="clearable" [(value)]="value" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Outline: Story = {};
export const Filled: Story = { args: { variant: "filled" } };
export const Underline: Story = { args: { variant: "underline" } };
export const Invalid: Story = { args: { invalid: true, value: "nope" } };
export const Required: Story = { args: { required: true } };
export const Disabled: Story = { args: { disabled: true, value: "locked@example.com" } };
export const ReadOnly: Story = { args: { readOnly: true, value: "read@example.com" } };
export const Loading: Story = {
  args: { loading: true, label: "Username", helperText: "Checking availability…" },
};
export const Clearable: Story = { args: { clearable: true, label: "Search", value: "Escape clears me" } };

export const PrefixAndSuffix: Story = {
  render: () => ({
    moduleMetadata: { imports: [NexaInput] },
    template: `<nexa-input label="Website" placeholder="my-site">
      <span nexaPrefix>https://</span>
      <span nexaSuffix>.com</span>
    </nexa-input>`,
  }),
};

export const CharacterCount: Story = {
  render: () => ({
    moduleMetadata: { imports: [NexaInput] },
    template: `<nexa-input label="Bio" [maxLength]="80" showCount helperText="Short is sweet." />`,
  }),
};

export const ReactiveForm: Story = {
  render: () => ({
    props: {
      control: new FormControl("", {
        nonNullable: true,
        validators: [Validators.required, Validators.email],
      }),
    },
    moduleMetadata: { imports: [NexaInput, ReactiveFormsModule, JsonPipe] },
    template: `
      <nexa-input label="Email" [formControl]="control" clearable
        helperText="Touch and leave the field empty to see validation."
        [errorText]="control.hasError('required') ? 'Email is required.' : 'That is not an email address.'" />
      <pre>value: {{ control.value | json }}  status: {{ control.status }}</pre>`,
  }),
};
