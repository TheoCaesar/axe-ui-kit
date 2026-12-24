import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../button/button";
import { AnimatedNumber, type AnimatedNumberProps } from "./animated-number";

const meta = {
  title: "Components/Animated number",
  component: AnimatedNumber,
  args: { value: 12500, duration: 1200, prefix: "", suffix: "+", locale: "en", style: { fontSize: 40 } },
  argTypes: { locale: { control: "inline-radio", options: ["en", "nl", "fr"] } },
} satisfies Meta<AnimatedNumberProps>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Change `value` in the controls: it counts on from the number on screen. */
export const Default: Story = {};
function ChangeDemo(args: AnimatedNumberProps) {
  const [value, setValue] = useState(1280);
  return (
    <div style={{ display: "grid", gap: 16, justifyItems: "center" }}>
      <AnimatedNumber {...args} value={value} />
      <div style={{ display: "flex", gap: 8 }}>
        <Button variant="secondary" onClick={() => setValue((old) => old - 350)}>
          Less
        </Button>
        <Button onClick={() => setValue((old) => old + 350)}>More</Button>
      </div>
    </div>
  );
}
export const Money: Story = {
  args: { suffix: "", format: { style: "currency", currency: "EUR" } },
  render: (args) => <ChangeDemo {...args} />,
};
