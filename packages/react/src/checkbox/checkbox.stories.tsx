import type { Meta, StoryObj } from "@storybook/react-vite";
import { CHECKBOX_SIZES, CHECKBOX_VARIANTS, getGroupCheckedState } from "@nexa-ui/core";
import { useState } from "react";
import { Checkbox } from "./checkbox";

const meta = {
  title: "Components/Checkbox",
  component: Checkbox,
  args: { children: "Remember me" },
  argTypes: {
    variant: { control: "select", options: CHECKBOX_VARIANTS },
    size: { control: "select", options: CHECKBOX_SIZES },
    labelPosition: { control: "inline-radio", options: ["end", "start"] },
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Checked: Story = { args: { defaultChecked: true } };
export const Indeterminate: Story = { args: { defaultChecked: "indeterminate" } };
export const Outline: Story = { args: { variant: "outline", defaultChecked: true } };
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 12 }}>
      {CHECKBOX_SIZES.map((size) => (
        <Checkbox key={size} {...args} size={size} defaultChecked>
          Size {size}
        </Checkbox>
      ))}
    </div>
  ),
};
export const LabelStart: Story = { args: { labelPosition: "start" } };
export const WithHelperText: Story = { args: { helperText: "Keeps you signed in for 30 days." } };
export const Invalid: Story = {
  args: {
    invalid: true,
    required: true,
    children: "I accept the terms",
    errorText: "You must accept the terms.",
  },
};
export const Disabled: Story = { args: { disabled: true, defaultChecked: true } };
export const ReadOnly: Story = { args: { readOnly: true, defaultChecked: true } };

const toppings = ["Cheese", "Mushrooms", "Olives"];

function SelectAllDemo() {
  const [selected, setSelected] = useState([true, false, false]);
  const all = getGroupCheckedState(selected);
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <Checkbox checked={all} onCheckedChange={(next) => setSelected(selected.map(() => next))}>
        All toppings
      </Checkbox>
      <div style={{ display: "grid", gap: 8, paddingInlineStart: 24 }}>
        {toppings.map((name, i) => (
          <Checkbox
            key={name}
            checked={selected[i]}
            onCheckedChange={(next) => setSelected(selected.map((v, j) => (j === i ? next : v)))}
          >
            {name}
          </Checkbox>
        ))}
      </div>
    </div>
  );
}

/** The classic use of indeterminate: a parent that reflects its children. */
export const SelectAll: Story = { render: () => <SelectAllDemo /> };
