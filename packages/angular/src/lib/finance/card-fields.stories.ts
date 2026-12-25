import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { EMPTY_CARD } from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaBankCard } from "./bank-card";
import { NexaCardFields } from "./card-fields";
import { TEST_CARD } from "./finance-samples";
import { bind, show } from "./finance-story";

const moduleMetadata = { imports: [NexaCardFields, NexaButton, NexaBankCard] };
const meta: Meta = {
  title: "Finance/CardFields",
  args: {},
  render: show("nexa-card-fields", { ...moduleMetadata, around: "width: min(340px, 100vw - 2rem)" }),
};
export default meta;
type Story = StoryObj;

/** Try the test number 4242 4242 4242 4242. */
export const Default: Story = {};
export const WithName: Story = { args: { showName: true } };
export const OnACard: Story = {
  render: (args) => ({
    props: { ...args, card: { ...EMPTY_CARD, number: TEST_CARD, name: "Ada Lovelace" } },
    moduleMetadata,
    template: `<div style="display: grid; gap: 20px; justify-items: center; width: min(340px, 100vw - 2rem)">
  <nexa-bank-card bank="Nexa Bank" design="aurora" revealed [number]="card.number" [expiry]="card.expiry" [holder]="card.name" />
  <nexa-card-fields ${bind(args)} showName [(value)]="card" />
 </div>`,
  }),
};
export const PressPay: Story = {
  render: (args) => ({
    props: { ...args, pressed: false, valid: false },
    moduleMetadata,
    template: `<div style="display: grid; gap: 16px; width: min(340px, 100vw - 2rem)">
  <nexa-card-fields ${bind(args)} [showErrors]="pressed" (checked)="valid = $event.valid" />
  <button nexaButton (click)="pressed = true">{{ pressed && valid ? "This card is fine" : "Pay €25" }}</button>
 </div>`,
  }),
};
