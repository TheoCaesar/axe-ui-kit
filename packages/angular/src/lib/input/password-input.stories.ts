import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { JsonPipe } from "@angular/common";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { getDefaultPasswordRules, passwordRules } from "@nexa-ui/core";
import { NexaPasswordInput, passwordRulesValidator } from "./password-input";

type Args = {
  label: string;
  helperText: string;
  rules: boolean;
  showStrength: boolean;
  disabled: boolean;
  required: boolean;
  value: string;
};

/** Made up. Kept apart from the field, because secret scanners such as GitGuardian flag a text inside a password field. */
const sample = "nexa-ui-kit";

const meta: Meta<Args> = {
  title: "Components/Password Input",
  args: {
    label: "Password",
    helperText: "",
    rules: false,
    showStrength: false,
    disabled: false,
    required: false,
    value: "",
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaPasswordInput] },
    template: `<nexa-password-input [label]="label" [helperText]="helperText" [rules]="rules"
      [showStrength]="showStrength" [disabled]="disabled" [required]="required" [(value)]="value" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

/** Show/hide toggle only, for sign-in forms. */
export const Basic: Story = { args: { helperText: "The toggle keeps focus in the field." } };
/** Live checklist with the default rules. */
export const WithRequirements: Story = { args: { label: "New password", rules: true } };
export const WithStrengthMeter: Story = { args: { label: "New password", showStrength: true } };
export const RequirementsAndStrength: Story = {
  args: { label: "New password", rules: true, showStrength: true, required: true },
};
export const Disabled: Story = { args: { disabled: true, value: sample } };

/** Your own rules: length 12, and a custom check. */
export const CustomRules: Story = {
  render: () => ({
    props: {
      rules: [
        passwordRules.minLength(12),
        passwordRules.number(),
        passwordRules.custom(
          "no-name",
          "Does not contain your username (ada)",
          (v: string) => !/ada/i.test(v),
        ),
      ],
    },
    moduleMetadata: { imports: [NexaPasswordInput] },
    template: `<nexa-password-input label="New password" [rules]="rules" showStrength />`,
  }),
};

/** Reactive forms, with `passwordRulesValidator` using the same rules. */
export const ReactiveForm: Story = {
  render: () => {
    const rules = getDefaultPasswordRules();
    return {
      props: {
        rules,
        control: new FormControl("", {
          nonNullable: true,
          validators: [Validators.required, passwordRulesValidator(rules)],
        }),
      },
      moduleMetadata: { imports: [NexaPasswordInput, ReactiveFormsModule, JsonPipe] },
      template: `<div style="display: grid; gap: 12px; max-width: 320px">
        <nexa-password-input label="New password" errorText="Meet every requirement below."
          [rules]="rules" showStrength [formControl]="control" />
        <code>valid: {{ control.valid }} · errors: {{ control.errors | json }}</code>
      </div>`,
    };
  },
};
