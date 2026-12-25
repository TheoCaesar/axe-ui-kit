import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { PAYEES } from "./finance-samples";
import { bind, show } from "./finance-story";
import { NexaPayeePicker } from "./payee-picker";

const moduleMetadata = { imports: [NexaPayeePicker] };
const meta: Meta = {
  title: "Finance/PayeePicker",
  args: { payees: PAYEES, showRecent: true, fullWidth: true },
  render: show("nexa-payee-picker", { ...moduleMetadata, around: "width: min(340px, 100vw - 2rem)" }),
};
export default meta;
type Story = StoryObj;

/** Search by name, number or bank. */
export const Default: Story = {};
export const OnlySearch: Story = { args: { showRecent: false } };
export const AddSomebody: Story = {
  render: (args) => ({
    props: {
      ...args,
      value: null,
      make: (count: number) => ({
        id: `new-${count}`,
        name: `New person ${count - 3}`,
        number: "FR1420041010050500013M02606",
      }),
    },
    moduleMetadata,
    template: `<div style="width: min(340px, 100vw - 2rem)"><nexa-payee-picker ${bind(args)} addable [(value)]="value" (add)="payees = payees.concat(make(payees.length)); value = payees[payees.length - 1].id" /></div>`,
  }),
};
