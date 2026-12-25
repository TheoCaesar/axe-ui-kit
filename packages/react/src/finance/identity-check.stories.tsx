import { FINANCE_VARIANTS, IDENTITY_STATUSES } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { wait } from "./finance-samples";
import { IdentityCheck } from "./identity-check";

const meta = {
  title: "Finance/IdentityCheck",
  component: IdentityCheck,
  args: { onSubmit: () => wait(), selfie: true, style: { maxWidth: 560 } },
  argTypes: {
    status: { control: "select", options: IDENTITY_STATUSES },
    variant: { control: "select", options: FINANCE_VARIANTS },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof IdentityCheck>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Any picture works, and it stays in your browser. */
export const Default: Story = {};
export const Checking: Story = { args: { status: "checking" } };
export const Approved: Story = { args: { status: "approved" } };
export const Rejected: Story = {
  render: function Render(args) {
    const [status, setStatus] = useState<"rejected" | "open">("rejected");
    return (
      <IdentityCheck
        {...args}
        status={status}
        reason="The photo is too dark."
        onRetry={() => setStatus("open")}
      />
    );
  },
};
