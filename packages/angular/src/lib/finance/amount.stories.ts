import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { AMOUNT_COLORS, AMOUNT_SIZES, MONEY_SIGNS } from "@nexa-ui/core";
import { NexaSwitch } from "../switch/switch";
import { NexaAmount } from "./amount";
import { bind, show } from "./finance-story";

const moduleMetadata = { imports: [NexaAmount, NexaSwitch] };
const meta: Meta = {
  title: "Finance/Amount",
  args: { value: 1234.56, currency: "EUR" },
  argTypes: {
    size: { control: "select", options: AMOUNT_SIZES },
    color: { control: "select", options: AMOUNT_COLORS },
    sign: { control: "select", options: MONEY_SIGNS },
    currency: { control: "select", options: ["EUR", "USD", "GBP", "JPY", "KES"] },
    locale: { control: "select", options: ["en", "nl", "de", "fr", "ja"] },
  },
  render: show("nexa-amount", { ...moduleMetadata }),
};
export default meta;
type Story = StoryObj;

export const Default: Story = {};
export const Sizes: Story = {
  render: (args) => ({
    props: { ...args, sizes: AMOUNT_SIZES },
    moduleMetadata,
    template: `<div style="display: grid; gap: 12px">@for (one of sizes; track one) { <nexa-amount ${bind(args, "size")} [size]="one" [smallCents]="one === 'xl'" /> }</div>`,
  }),
};
/** Money in is green. Money out stays black: most lines are money out. */
export const InAndOut: Story = {
  args: { sign: "always", color: "income" },
  render: (args) => ({
    props: args,
    moduleMetadata,
    template: `<div style="display: grid; gap: 8px; justify-items: end">
   <nexa-amount ${bind(args, "value")} [value]="3150" />
   <nexa-amount ${bind(args, "value")} [value]="-42.8" />
   <nexa-amount ${bind(args, "value")} [value]="-129" crossed />
 </div>`,
  }),
};
export const Currencies: Story = {
  render: (args) => ({
    props: { ...args, list: ["EUR", "USD", "JPY", "KES", "KWD"] },
    moduleMetadata,
    template: `<div style="display: grid; gap: 8px; justify-items: end">@for (one of list; track one) { <nexa-amount ${bind(args, "currency")} [currency]="one" /> }</div>`,
  }),
};
export const HideTheBalance: Story = {
  args: { size: "xl" },
  render: (args) => ({
    props: { ...args, hide: true },
    moduleMetadata,
    template: `<div style="display: grid; gap: 16px"><nexa-amount ${bind(args)} [hideAmount]="hide" /><nexa-switch [(checked)]="hide">Hide my balance</nexa-switch></div>`,
  }),
};
export const Compact: Story = { args: { value: 1_250_000, compact: true, uppercase: true, size: "lg" } };
