import { BUTTON_VARIANTS, INPUT_GROUP_VARIANTS, INPUT_SIZES } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../button/button";
import { Input } from "../input/input";
import { Select } from "../select/select";
import { InputGroup, InputGroupText } from "./input-group";

const meta = {
  title: "Components/InputGroup",
  component: InputGroup,
  args: {
    label: "Website",
    size: "md",
    variant: "outline",
    buttonVariant: "secondary",
    disabled: false,
    invalid: false,
    required: false,
    children: [
      <InputGroupText key="a">https://</InputGroupText>,
      <Input key="b" placeholder="acme" />,
      <InputGroupText key="c">.com</InputGroupText>,
    ],
  },
  argTypes: {
    size: { control: "inline-radio", options: INPUT_SIZES },
    variant: { control: "inline-radio", options: INPUT_GROUP_VARIANTS },
    buttonVariant: { control: "select", options: BUTTON_VARIANTS },
    children: { control: false },
  },
  render: (args) => (
    <div style={{ width: 400, maxWidth: "100%" }}>
      <InputGroup fullWidth {...args} />
    </div>
  ),
} satisfies Meta<typeof InputGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

export const WithTexts: Story = {};
export const WithADropdown: Story = {
  args: {
    label: "Price",
    helperText: "Without tax",
    children: [
      <Input key="a" inputMode="decimal" placeholder="0.00" />,
      <Select
        key="b"
        aria-label="Currency"
        defaultValue="eur"
        options={[
          { value: "eur", label: "EUR" },
          { value: "usd", label: "USD" },
        ]}
      />,
    ],
  },
};
export const WithAButton: Story = {
  render: function WithButton(args) {
    const [sent, setSent] = useState(false);
    return (
      <div style={{ width: 400, maxWidth: "100%" }}>
        <InputGroup fullWidth {...args} label="Newsletter" helperText={sent ? "Thank you!" : "Once a month"}>
          <Input type="email" placeholder="you@example.com" />
          <Button onClick={() => setSent(true)}>Subscribe</Button>
        </InputGroup>
      </div>
    );
  },
};
export const WithAnError: Story = { args: { invalid: true, errorText: "This name is taken." } };
