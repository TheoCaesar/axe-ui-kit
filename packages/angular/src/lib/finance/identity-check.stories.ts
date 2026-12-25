import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FINANCE_VARIANTS, IDENTITY_STATUSES } from "@nexa-ui/core";
import { wait } from "./finance-samples";
import { bind, show } from "./finance-story";
import { NexaIdentityCheck } from "./identity-check";

const moduleMetadata = { imports: [NexaIdentityCheck] };
const meta: Meta = {
  title: "Finance/IdentityCheck",
  args: { send: () => wait(), selfie: true },
  argTypes: {
    status: { control: "select", options: IDENTITY_STATUSES },
    variant: { control: "select", options: FINANCE_VARIANTS },
  },
  parameters: { layout: "padded" },
  render: show("nexa-identity-check", { ...moduleMetadata, around: "max-width: 560px" }),
};
export default meta;
type Story = StoryObj;

/** Any picture works, and it stays in your browser. */
export const Default: Story = {};
export const Checking: Story = { args: { status: "checking" } };
export const Approved: Story = { args: { status: "approved" } };
export const Rejected: Story = {
  render: (args) => ({
    props: { ...args, status: "rejected" },
    moduleMetadata,
    template: `<div style="max-width: 560px"><nexa-identity-check ${bind(args)} [status]="status" reason="The photo is too dark." (retried)="status = 'open'" /></div>`,
  }),
};
