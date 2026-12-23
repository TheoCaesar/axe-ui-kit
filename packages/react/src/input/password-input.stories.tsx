import type { Meta, StoryObj } from "@storybook/react-vite";
import { arePasswordRulesMet, getDefaultPasswordRules, passwordRules } from "@nexa-ui/core";
import { useState } from "react";
import { PasswordInput } from "./password-input";

/** Made up. Kept apart from the field, because secret scanners such as GitGuardian flag a text inside a password field. */
const sample = "nexa-ui-kit";

const meta = {
  title: "Components/Password Input",
  component: PasswordInput,
  args: { label: "Password" },
} satisfies Meta<typeof PasswordInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Show/hide toggle only, for sign-in forms. */
export const Basic: Story = { args: { helperText: "The toggle keeps focus in the field." } };

/** Live checklist with the default rules. */
export const WithRequirements: Story = { args: { label: "New password", rules: true } };

export const WithStrengthMeter: Story = { args: { label: "New password", showStrength: true } };

/** Checklist and meter together, as on a sign-up form. */
export const RequirementsAndStrength: Story = {
  args: { label: "New password", rules: true, showStrength: true, required: true },
};

/** Your own rules: length 12, and a custom check. */
export const CustomRules: Story = {
  args: {
    label: "New password",
    rules: [
      passwordRules.minLength(12),
      passwordRules.number(),
      passwordRules.custom("no-name", "Does not contain your username (ada)", (v) => !/ada/i.test(v)),
    ],
    showStrength: true,
  },
};

export const Disabled: Story = { args: { disabled: true, defaultValue: sample } };

const rules = getDefaultPasswordRules();

function SignUpForm() {
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const valid = arePasswordRulesMet(password, rules);
  return (
    <form
      style={{ display: "grid", gap: 16, maxWidth: 320 }}
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(true);
      }}
    >
      <PasswordInput
        label="New password"
        value={password}
        onValueChange={setPassword}
        rules={rules}
        showStrength
        invalid={submitted && !valid}
        errorText="Meet every requirement below."
      />
      <button type="submit">Create account</button>
      {submitted && valid && <p>Account created.</p>}
    </form>
  );
}

/** Controlled, with validation on submit using `arePasswordRulesMet`. */
export const Controlled: Story = { render: () => <SignUpForm /> };
