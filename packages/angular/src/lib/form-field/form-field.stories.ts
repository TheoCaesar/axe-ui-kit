import { FORM_FIELD_ORIENTATIONS, FORM_FIELD_SIZES } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { NEXA_FORM_FIELD } from "./form-field";

type Args = {
  label: string;
  helperText: string;
  errorText: string;
  size: (typeof FORM_FIELD_SIZES)[number];
  orientation: (typeof FORM_FIELD_ORIENTATIONS)[number];
  disabled: boolean;
  required: boolean;
  invalid: boolean;
  fullWidth: boolean;
  hideLabel: boolean;
};

const meta: Meta<Args> = {
  title: "Components/FormField",
  args: {
    label: "Country",
    helperText: "Where you live now.",
    errorText: "Choose a country.",
    size: "md",
    orientation: "vertical",
    disabled: false,
    required: false,
    invalid: false,
    fullWidth: false,
    hideLabel: false,
  },
  argTypes: {
    size: { control: "inline-radio", options: FORM_FIELD_SIZES },
    orientation: { control: "inline-radio", options: FORM_FIELD_ORIENTATIONS },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [...NEXA_FORM_FIELD] },
    template: `<nexa-form-field [label]="label" [helperText]="helperText" [errorText]="errorText" [size]="size" [orientation]="orientation" [disabled]="disabled" [required]="required" [invalid]="invalid" [fullWidth]="fullWidth" [hideLabel]="hideLabel">
      <select nexaFormFieldControl><option>Netherlands</option><option>Italy</option></select>
    </nexa-form-field>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Invalid: Story = { args: { invalid: true, required: true } };
export const Disabled: Story = { args: { disabled: true } };
export const Horizontal: Story = { args: { orientation: "horizontal", fullWidth: true } };
export const PlainControls: Story = {
  render: () => ({
    props: { sizes: FORM_FIELD_SIZES },
    moduleMetadata: { imports: [...NEXA_FORM_FIELD] },
    template: `<div style="display: grid; gap: 16px; max-width: 420px">
      @for (size of sizes; track size) {
        <nexa-form-field [label]="'Size ' + size" [size]="size" fullWidth>
          <input nexaFormFieldControl placeholder="A plain input" />
        </nexa-form-field>
      }
      <nexa-form-field label="Message" optionalText="(optional)" helperText="A plain textarea." fullWidth>
        <textarea nexaFormFieldControl rows="3"></textarea>
      </nexa-form-field>
    </div>`,
  }),
};
export const Group: Story = {
  render: () => ({
    moduleMetadata: { imports: [...NEXA_FORM_FIELD] },
    template: `<nexa-form-field label="Birthday" helperText="Day, month and year." group required>
      <input aria-label="Day" placeholder="DD" size="2" />
      <input aria-label="Month" placeholder="MM" size="2" />
      <input aria-label="Year" placeholder="YYYY" size="4" />
    </nexa-form-field>`,
  }),
};
export const ReactiveForm: Story = {
  render: () => ({
    props: { email: new FormControl("", [Validators.required, Validators.email]) },
    moduleMetadata: { imports: [...NEXA_FORM_FIELD, ReactiveFormsModule] },
    template: `<nexa-form-field label="Email" helperText="Leave the field to see the error."
      [errorTexts]="{ required: 'Fill in your email.', email: 'This is not an email address.' }">
      <input nexaFormFieldControl type="email" [formControl]="email" />
    </nexa-form-field>`,
  }),
};
