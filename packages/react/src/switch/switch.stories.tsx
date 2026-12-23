import type { Meta, StoryObj } from "@storybook/react-vite";
import { SWITCH_COLORS, SWITCH_SIZES } from "@nexa-ui/core";
import { useState } from "react";
import { Switch } from "./switch";

const meta = {
  title: "Components/Switch",
  component: Switch,
  args: { children: "Airplane mode" },
  argTypes: {
    size: { control: "select", options: SWITCH_SIZES },
    color: { control: "select", options: SWITCH_COLORS },
    labelPosition: { control: "inline-radio", options: ["end", "start"] },
  },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Checked: Story = { args: { defaultChecked: true } };
export const WithIcons: Story = { args: { showIcons: true, defaultChecked: true } };
export const Colors: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 12 }}>
      {SWITCH_COLORS.map((color) => (
        <Switch key={color} {...args} color={color} defaultChecked>
          {color}
        </Switch>
      ))}
    </div>
  ),
};
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 12 }}>
      {SWITCH_SIZES.map((size) => (
        <Switch key={size} {...args} size={size} defaultChecked>
          Size {size}
        </Switch>
      ))}
    </div>
  ),
};
export const LabelStart: Story = { args: { labelPosition: "start" } };
export const WithHelperText: Story = { args: { helperText: "Turns off calls, messages and Wi-Fi." } };
export const Invalid: Story = {
  args: { invalid: true, required: true, children: "Accept the terms", errorText: "This is required." },
};
export const Disabled: Story = { args: { disabled: true, defaultChecked: true } };
export const ReadOnly: Story = { args: { readOnly: true, defaultChecked: true } };
export const Loading: Story = { args: { loading: true, defaultChecked: true } };

function SaveDemo() {
  const [on, setOn] = useState(false);
  const [saving, setSaving] = useState(false);
  return (
    <Switch
      checked={on}
      loading={saving}
      helperText={saving ? "Saving…" : "Saved on the server, so it takes a moment."}
      onCheckedChange={(next) => {
        setSaving(true);
        setTimeout(() => {
          setOn(next);
          setSaving(false);
        }, 800);
      }}
    >
      Email notifications
    </Switch>
  );
}

/** A setting saved to a server: the switch shows a spinner and blocks input until the save is done. */
export const SavingToServer: Story = { render: () => <SaveDemo /> };
