import { FormField } from "@nexa-ui/react";

export default function Plain() {
  return (
    <div className="demo-field">
      <FormField label="Country" helperText="Where you live now." fullWidth>
        <select>
          <option>Netherlands</option>
          <option>Italy</option>
        </select>
      </FormField>
      <FormField label="Volume" fullWidth>
        <input type="range" />
      </FormField>
      <FormField label="Contract" optionalText="(optional)" fullWidth>
        <input type="file" />
      </FormField>
    </div>
  );
}
