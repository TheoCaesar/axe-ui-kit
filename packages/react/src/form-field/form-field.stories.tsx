import { FORM_FIELD_ORIENTATIONS, FORM_FIELD_SIZES } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { FormField } from "./form-field";

const meta = {
  title: "Components/FormField",
  component: FormField,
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
    children: (
      <select>
        <option>Netherlands</option>
        <option>Italy</option>
      </select>
    ),
  },
  argTypes: {
    size: { control: "inline-radio", options: FORM_FIELD_SIZES },
    orientation: { control: "inline-radio", options: FORM_FIELD_ORIENTATIONS },
    children: { control: false },
  },
} satisfies Meta<typeof FormField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Invalid: Story = { args: { invalid: true, required: true } };
export const Disabled: Story = { args: { disabled: true } };
export const Horizontal: Story = { args: { orientation: "horizontal", fullWidth: true } };
export const PlainControls: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 16, maxWidth: 420 }}>
      {FORM_FIELD_SIZES.map((size) => (
        <FormField key={size} label={`Size ${size}`} size={size} fullWidth>
          <input placeholder="A plain <input>" />
        </FormField>
      ))}
      <FormField label="Message" optionalText="(optional)" helperText="A plain <textarea>." fullWidth>
        <textarea rows={3} />
      </FormField>
      <FormField label="Volume" fullWidth>
        <input type="range" />
      </FormField>
    </div>
  ),
};
export const Group: Story = {
  render: () => (
    <FormField label="Birthday" helperText="Day, month and year." group required>
      <input aria-label="Day" placeholder="DD" size={2} />
      <input aria-label="Month" placeholder="MM" size={2} />
      <input aria-label="Year" placeholder="YYYY" size={4} />
    </FormField>
  ),
};
export const FunctionChild: Story = {
  render: () => (
    <FormField label="Website" helperText="The control can be deeper inside.">
      {(props) => (
        <span>
          https:// <input {...props} />
        </span>
      )}
    </FormField>
  ),
};
