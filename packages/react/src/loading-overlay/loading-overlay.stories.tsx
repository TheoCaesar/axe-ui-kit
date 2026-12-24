import { LOADING_OVERLAY_VEILS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../button/button";
import { Card, CardBody } from "../card/card";
import { Input } from "../input/input";
import { Spinner } from "../spinner/spinner";
import { LoadingOverlay, type LoadingOverlayProps } from "./loading-overlay";

const meta = {
  title: "Components/Loading overlay",
  component: LoadingOverlay,
  args: { loading: true, label: "Saving…", veil: "light", blur: false, delay: 150 },
  argTypes: { veil: { control: "inline-radio", options: LOADING_OVERLAY_VEILS } },
} satisfies Meta<LoadingOverlayProps>;

export default meta;
type Story = StoryObj<typeof meta>;

function Form({ onSave }: { onSave?: () => void }) {
  return (
    <Card style={{ width: 340 }}>
      <CardBody style={{ display: "grid", gap: 16 }}>
        <Input label="Name" defaultValue="Ada Lovelace" fullWidth />
        <Input label="City" defaultValue="London" fullWidth />
        <Button onClick={onSave}>Save</Button>
      </CardBody>
    </Card>
  );
}
export const OverAForm: Story = {
  render: (args) => (
    <LoadingOverlay {...args}>
      <Form />
    </LoadingOverlay>
  ),
};
function SaveDemo(args: LoadingOverlayProps) {
  const [loading, setLoading] = useState(false);
  const save = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1800);
  };
  return (
    <LoadingOverlay {...args} loading={loading}>
      <Form onSave={save} />
    </LoadingOverlay>
  );
}
/** Press "Save". The focus is back on the button after it. */
export const PressSave: Story = { render: (args) => <SaveDemo {...args} /> };
export const WholeWindow: Story = {
  args: { fullScreen: true, blur: true, label: "Signing you in…" },
  render: PressSave.render,
};
export const WithASpinner: Story = {
  args: { loader: <Spinner size="lg" label="" />, veil: "strong" },
  render: OverAForm.render,
};
