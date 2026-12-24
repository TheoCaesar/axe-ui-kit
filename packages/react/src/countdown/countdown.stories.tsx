import { COUNTDOWN_SIZES, COUNTDOWN_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../button/button";
import { Countdown, type CountdownProps } from "./countdown";

const day = 24 * 60 * 60_000;
const meta = {
  title: "Components/Countdown",
  component: Countdown,
  args: {
    to: Date.now() + 12 * day + 5_000_000,
    variant: "boxes",
    size: "md",
    locale: "en",
    bordered: false,
  },
  argTypes: {
    to: { control: "date" },
    variant: { control: "inline-radio", options: COUNTDOWN_VARIANTS },
    size: { control: "inline-radio", options: COUNTDOWN_SIZES },
    locale: { control: "inline-radio", options: ["en", "nl", "fr"] },
  },
} satisfies Meta<CountdownProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Boxes: Story = {};
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 24, justifyItems: "center" }}>
      {COUNTDOWN_SIZES.map((size) => (
        <Countdown key={size} {...args} size={size} />
      ))}
    </div>
  ),
};
export const InText: Story = {
  args: { variant: "text" },
  render: (args) => (
    <p>
      The sale ends in <Countdown {...args} />.
    </p>
  ),
};
function SoonDemo(args: CountdownProps) {
  const [to, setTo] = useState(() => Date.now() + 10_000);
  return (
    <div style={{ display: "grid", gap: 16, justifyItems: "center" }}>
      <Countdown {...args} to={to} units={["minute", "second"]} completed="We are live!" />
      <Button variant="secondary" onClick={() => setTo(Date.now() + 10_000)}>
        Again
      </Button>
    </div>
  );
}
/** Ten seconds, and then another text. */
export const WhenItIsOver: Story = { render: (args) => <SoonDemo {...args} /> };
