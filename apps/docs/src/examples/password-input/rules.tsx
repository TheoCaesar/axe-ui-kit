import { passwordRules } from "@nexa-ui/core";
import { PasswordInput } from "@nexa-ui/react";

const rules = [
  passwordRules.minLength(12),
  passwordRules.number(),
  passwordRules.custom("no-name", "Does not contain your name (ada)", (value) => !/ada/i.test(value)),
];

export default function Rules() {
  return (
    <div className="demo-field">
      <PasswordInput label="New password" rules={rules} fullWidth />
    </div>
  );
}
