import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { BUTTON_VARIANTS, INPUT_GROUP_VARIANTS, INPUT_SIZES } from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { show } from "../finance/finance-story";
import { NexaInput } from "../input/input";
import { NexaSelect } from "../select/select";
import { NEXA_INPUT_GROUP } from "./input-group";

const parts = {
  imports: [NexaButton, NexaInput, NexaSelect, ...NEXA_INPUT_GROUP],
  around: "width: 400px; max-width: 100%",
  more: "fullWidth",
};
const meta: Meta = {
  title: "Components/InputGroup",
  args: {
    label: "Website",
    size: "md",
    variant: "outline",
    buttonVariant: "secondary",
    disabled: false,
    invalid: false,
    required: false,
  },
  argTypes: {
    size: { control: "inline-radio", options: INPUT_SIZES },
    variant: { control: "inline-radio", options: INPUT_GROUP_VARIANTS },
    buttonVariant: { control: "select", options: BUTTON_VARIANTS },
  },
  render: show("nexa-input-group", {
    ...parts,
    inside:
      '<span nexaInputGroupText>https://</span><nexa-input placeholder="acme" /><span nexaInputGroupText>.com</span>',
  }),
};
export default meta;
type Story = StoryObj;

export const WithTexts: Story = {};
export const WithADropdown: Story = {
  args: { label: "Price", helperText: "Without tax" },
  render: show("nexa-input-group", {
    ...parts,
    props: () => ({
      currencies: [
        { value: "eur", label: "EUR" },
        { value: "usd", label: "USD" },
      ],
    }),
    inside:
      '<nexa-input placeholder="0.00" /><nexa-select ariaLabel="Currency" value="eur" [options]="currencies" />',
  }),
};
export const WithAButton: Story = {
  args: { label: "Newsletter", helperText: "Once a month" },
  render: show("nexa-input-group", {
    ...parts,
    inside:
      '<nexa-input type="email" placeholder="you@example.com" /><button nexaButton (click)="helperText = \'Thank you!\'">Subscribe</button>',
  }),
};
export const WithAnError: Story = { args: { invalid: true, errorText: "This name is taken." } };
