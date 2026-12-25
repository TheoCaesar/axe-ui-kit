import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { BANK_CARD_SIZES, BANK_CARD_STYLES, CARD_NETWORKS } from "@nexa-ui/core";
import { NexaSwitch } from "../switch/switch";
import { NexaBankCard } from "./bank-card";
import { TEST_CARD } from "./finance-samples";
import { bind, show } from "./finance-story";

const moduleMetadata = { imports: [NexaBankCard, NexaSwitch] };
const meta: Meta = {
  title: "Finance/BankCard",
  args: {
    bank: "Nexa Bank",
    kind: "Debit",
    holder: "Ada Lovelace",
    number: TEST_CARD,
    expiry: "0528",
    flippable: true,
    revealable: true,
  },
  argTypes: {
    design: { control: "select", options: BANK_CARD_STYLES },
    size: { control: "select", options: BANK_CARD_SIZES },
    network: { control: "select", options: CARD_NETWORKS },
    color: { control: "color" },
    secondaryColor: { control: "color" },
  },
  render: show("nexa-bank-card", { ...moduleMetadata }),
};
export default meta;
type Story = StoryObj;

/** Press the button in the corner to turn it around. */
export const Default: Story = {};
export const Designs: Story = {
  parameters: { layout: "padded" },
  render: (args) => ({
    props: { ...args, list: BANK_CARD_STYLES },
    moduleMetadata,
    template: `<div style="display: flex; flex-wrap: wrap; gap: 20px">@for (one of list; track one) { <nexa-bank-card ${bind(args, "bank", "flippable")} [design]="one" [bank]="one" /> }</div>`,
  }),
};
export const Sizes: Story = {
  parameters: { layout: "padded" },
  render: (args) => ({
    props: { ...args, list: ["sm", "md", "lg"] },
    moduleMetadata,
    template: `<div style="display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start">@for (one of list; track one) { <nexa-bank-card ${bind(args)} [size]="one" /> }</div>`,
  }),
};
/** The text becomes black or white by itself. Pick another colour in the controls. */
export const YourOwnColour: Story = { args: { color: "#0f766e", design: "waves" } };
/** The second colour is for the other parts of a design. */
export const TwoColours: Story = {
  ...Designs,
  args: { color: "#0f3d3e", secondaryColor: "#f4b942" },
};
export const Back: Story = { args: { flipped: true } };
export const Freeze: Story = {
  render: (args) => ({
    props: { ...args, frozen: true },
    moduleMetadata,
    template: `<div style="display: grid; gap: 16px"><nexa-bank-card ${bind(args)} [frozen]="frozen" /><nexa-switch [(checked)]="frozen">Freeze this card</nexa-switch></div>`,
  }),
};
/** Point at the number, and press the eye. */
export const ShowTheWholeNumber: Story = {};
/** With a switch of your own, outside the card. */
export const ShowTheNumberFromOutside: Story = {
  render: (args) => ({
    props: { ...args, revealed: false },
    moduleMetadata,
    template: `<div style="display: grid; gap: 16px"><nexa-bank-card ${bind(args, "revealable")} [revealed]="revealed" /><nexa-switch [(checked)]="revealed">Show the number</nexa-switch></div>`,
  }),
};
