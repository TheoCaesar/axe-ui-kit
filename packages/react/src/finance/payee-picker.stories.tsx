import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { PAYEES } from "./finance-samples";
import { PayeePicker } from "./payee-picker";

const meta = {
  title: "Finance/PayeePicker",
  component: PayeePicker,
  args: { payees: PAYEES, showRecent: true, fullWidth: true },
  decorators: [(Story) => <div style={{ width: "min(340px, 100vw - 2rem)" }}>{Story()}</div>],
} satisfies Meta<typeof PayeePicker>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Search by name, number or bank. */
export const Default: Story = {};
export const OnlySearch: Story = { args: { showRecent: false } };
export const AddSomebody: Story = {
  render: function Render(args) {
    const [payees, setPayees] = useState(PAYEES);
    const [value, setValue] = useState<string | null>(null);
    return (
      <PayeePicker
        {...args}
        payees={payees}
        value={value}
        onValueChange={setValue}
        onAdd={() => {
          const id = `new-${payees.length}`;
          setPayees([
            ...payees,
            { id, name: `New person ${payees.length - 3}`, number: "FR1420041010050500013M02606" },
          ]);
          setValue(id);
        }}
      />
    );
  },
};
