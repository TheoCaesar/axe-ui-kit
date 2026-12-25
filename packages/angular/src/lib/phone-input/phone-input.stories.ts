import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { INPUT_SIZES, INPUT_VARIANTS } from "@nexa-ui/core";
import { show } from "../finance/finance-story";
import { NexaPhoneInput } from "./phone-input";

const meta: Meta = {
  title: "Components/PhoneInput",
  args: { label: "Phone", defaultCountry: "NL", value: "", size: "md", variant: "outline", disabled: false },
  argTypes: {
    size: { control: "inline-radio", options: INPUT_SIZES },
    variant: { control: "select", options: INPUT_VARIANTS },
  },
  render: show("nexa-phone-input", {
    imports: [NexaPhoneInput],
    around: "width: 320px; max-width: 100%",
    more: 'fullWidth (valueChange)="value = $event"',
    after: '<p style="font-size: 14px">Your app gets: {{ value || "nothing yet" }}</p>',
  }),
};
export default meta;
type Story = StoryObj;

/** Type 0612345678. The 0 goes away when you leave the field. */
export const Default: Story = {};
/** Typing or pasting +44 changes the country too. */
export const WithANumber: Story = { args: { value: "+447911123456" } };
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
export const TooShort: Story = { args: { value: "+31612" } };
