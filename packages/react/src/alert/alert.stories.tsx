import type { Meta, StoryObj } from "@storybook/react-vite";
import { ALERT_ROLES, ALERT_STATUSES, ALERT_VARIANTS } from "@nexa-ui/core";
import { useState } from "react";
import { Button } from "../button/button";
import { Alert } from "./alert";

const meta = {
  title: "Components/Alert",
  component: Alert,
  args: { title: "Heads up", children: "A new version is available. Reload to update." },
  argTypes: {
    status: { control: "select", options: ALERT_STATUSES },
    variant: { control: "select", options: ALERT_VARIANTS },
    role: { control: "select", options: ALERT_ROLES },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Every status in every variant. */
export const Matrix: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 24 }}>
      {ALERT_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "grid", gap: 8 }}>
          {ALERT_STATUSES.map((status) => (
            <Alert
              key={status}
              status={status}
              variant={variant}
              title={`${status} · ${variant}`}
              role="none"
            >
              Something you should know about.
            </Alert>
          ))}
        </div>
      ))}
    </div>
  ),
};
export const DescriptionOnly: Story = { args: { title: undefined, status: "success", children: "Saved." } };
export const Closable: Story = { args: { closable: true } };
export const WithAction: Story = {
  args: {
    status: "danger",
    title: "Upload failed",
    children: "The server didn't respond.",
    action: (
      <Button size="sm" variant="danger">
        Retry
      </Button>
    ),
    closable: true,
  },
};
export const NoIcon: Story = { args: { icon: false } };

function AnnounceDemo() {
  const [shown, setShown] = useState(false);
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Button onClick={() => setShown(true)} disabled={shown}>
        Save
      </Button>
      {shown && (
        <Alert status="success" closable onOpenChange={setShown}>
          Settings saved.
        </Alert>
      )}
    </div>
  );
}

/**
 * Live regions announce content that appears, so the alert is rendered when
 * the event happens. With a screen reader on, pressing Save reads "Settings saved."
 */
export const AnnouncedOnSave: Story = { render: () => <AnnounceDemo /> };

/** Without and with `bordered`. You rarely need it: the colour is enough on most pages. */
export const Bordered: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 16 }}>
      {[false, true].map((bordered) => (
        <Alert key={String(bordered)} bordered={bordered} title="Heads up">
          A new version is available.
        </Alert>
      ))}
    </div>
  ),
};
