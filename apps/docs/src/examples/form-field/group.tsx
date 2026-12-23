import { FormField } from "@nexa-ui/react";

export default function Group() {
  return (
    <FormField label="Birthday" helperText="Day, month and year." group>
      <input aria-label="Day" placeholder="DD" size={2} />
      <input aria-label="Month" placeholder="MM" size={2} />
      <input aria-label="Year" placeholder="YYYY" size={4} />
    </FormField>
  );
}
