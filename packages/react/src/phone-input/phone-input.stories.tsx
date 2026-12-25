import { INPUT_SIZES, INPUT_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { PhoneInput } from "./phone-input";

const meta = {
  title: "Components/PhoneInput",
  component: PhoneInput,
  args: { label: "Phone", defaultCountry: "NL", size: "md", variant: "outline", disabled: false },
  argTypes: {
    size: { control: "inline-radio", options: INPUT_SIZES },
    variant: { control: "select", options: INPUT_VARIANTS },
  },
  render: function Show(args) {
    const [value, setValue] = useState(args.defaultValue ?? "");
    return (
      <div style={{ width: 320, maxWidth: "100%" }}>
        <PhoneInput fullWidth {...args} value={value} onValueChange={setValue} />
        <p style={{ fontSize: 14 }}>Your app gets: {value || "nothing yet"}</p>
      </div>
    );
  },
} satisfies Meta<typeof PhoneInput>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Type 0612345678. The 0 goes away when you leave the field. */
export const Default: Story = {};
/** Typing or pasting +44 changes the country too. */
export const WithANumber: Story = { args: { defaultValue: "+447911123456" } };
export const PreferredCountries: Story = { args: { preferred: ["NL", "BE", "DE"] } };
export const OnlySomeCountries: Story = { args: { countries: ["NL", "BE", "LU"] } };
/** The names of the countries come from the browser. */
export const InDutch: Story = {
  args: {
    label: "Telefoon",
    locale: "nl",
    labels: { search: "Zoek een land", short: "Dit nummer is te kort." },
  },
};
export const TooShort: Story = { args: { defaultValue: "+31612" } };
