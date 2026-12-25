import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FINANCE_VARIANTS } from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaAccountCard } from "./account-card";
import { ACCOUNTS } from "./finance-samples";
import { bind, show } from "./finance-story";
import { NexaSparkline } from "./sparkline";

const moduleMetadata = { imports: [NexaAccountCard, NexaButton, NexaSparkline] };
const meta: Meta = {
  title: "Finance/AccountCard",
  args: { account: ACCOUNTS[0]! },
  argTypes: { variant: { control: "select", options: FINANCE_VARIANTS } },
  render: show("nexa-account-card", { ...moduleMetadata, around: "width: min(320px, 100vw - 2rem)" }),
};
export default meta;
type Story = StoryObj;

export const Default: Story = {};
export const HiddenBalance: Story = { args: { hideBalance: true } };
export const WithChartAndButtons: Story = {
  args: { variant: "elevated" },
  render: show("nexa-account-card", {
    ...moduleMetadata,
    around: "width: min(320px, 100vw - 2rem)",
    props: () => ({ history: [1900, 2100, 1800, 2050, 2480] }),
    inside: `<nexa-sparkline nexaAccountChart variant="area" [data]="history" /><button nexaButton size="sm">Transfer</button><button nexaButton size="sm" variant="secondary">Statement</button>`,
  }),
};
/** The whole card is a button. */
export const ChooseOne: Story = {
  parameters: { layout: "padded" },
  render: (args) => ({
    props: { ...args, id: "daily", accounts: ACCOUNTS },
    moduleMetadata,
    template: `<div style="display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr))">
  @for (one of accounts; track one.id) { <nexa-account-card ${bind(args, "account")} [account]="one" pressable [selected]="one.id === id" (pressed)="id = one.id" /> }
 </div>`,
  }),
};
export const Bordered: Story = { args: { variant: "plain", bordered: true } };
