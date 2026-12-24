import { RELATIVE_TIME_STYLES } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../button/button";
import { RelativeTime, type RelativeTimeProps } from "./relative-time";

const meta = {
  title: "Components/Relative time",
  component: RelativeTime,
  args: { value: Date.now() - 5 * 60_000, format: "long", locale: "en" },
  argTypes: {
    value: { control: "date" },
    format: { control: "inline-radio", options: RELATIVE_TIME_STYLES },
    locale: { control: "inline-radio", options: ["en", "nl", "fr", "ar", "ja"] },
  },
} satisfies Meta<RelativeTimeProps>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Hold the pointer on it to see the exact time. */
export const Default: Story = {};
const minute = 60_000;
const start = Date.now();
const moments = [0, -5, -3 * 60, -24 * 60, -20 * 24 * 60, 45.5].map((minutes) => start + minutes * minute);
export const NearAndFar: Story = {
  render: (args) => (
    <ul style={{ display: "grid", gap: 8 }}>
      {moments.map((moment) => (
        <li key={moment}>
          <RelativeTime {...args} value={moment} />
        </li>
      ))}
    </ul>
  ),
};
function LiveDemo(args: RelativeTimeProps) {
  const [value, setValue] = useState(() => Date.now());
  return (
    <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
      <Button onClick={() => setValue(Date.now())}>Save</Button>
      <span>
        Saved <RelativeTime {...args} value={value} />
      </span>
    </div>
  );
}
/** Wait a minute: it changes by itself. */
export const StaysRight: Story = { render: (args) => <LiveDemo {...args} /> };
