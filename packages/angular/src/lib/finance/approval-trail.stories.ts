import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FINANCE_VARIANTS } from "@nexa-ui/core";
import { NexaApprovalTrail } from "./approval-trail";
import { TRAIL } from "./finance-samples";
import { show } from "./finance-story";

const moduleMetadata = { imports: [NexaApprovalTrail] };
const meta: Meta = {
  title: "Finance/ApprovalTrail",
  args: { entries: TRAIL },
  argTypes: { variant: { control: "select", options: FINANCE_VARIANTS } },
  render: show("nexa-approval-trail", { ...moduleMetadata, around: "width: min(380px, 100vw - 2rem)" }),
};
export default meta;
type Story = StoryObj;

export const Default: Story = {};
export const WithPictures: Story = { args: { showAvatars: true } };
/** Four eyes means two people. It warns when one person did both. */
export const SamePersonTwice: Story = {
  args: {
    entries: [TRAIL[0]!, { id: "2", action: "approved", person: "Ada Lovelace", date: "2026-12-22T09:31" }],
    samePersonText: (name: string) => `${name} made this payment and approved it too.`,
  },
};
export const Rejected: Story = {
  args: {
    entries: [
      TRAIL[0]!,
      {
        id: "2",
        action: "rejected",
        person: "Grace Hopper",
        role: "Controller",
        date: "2026-12-23T14:20",
        note: "The amount is not the one on the invoice.",
      },
    ],
  },
};
