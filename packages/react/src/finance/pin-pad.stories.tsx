import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { PinPad } from "./pin-pad";
import { isRightCode, wait } from "./finance-samples";

const meta = {
  title: "Finance/PinPad",
  component: PinPad,
  argTypes: { size: { control: "select", options: ["sm", "md", "lg"] } },
} satisfies Meta<typeof PinPad>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Any PIN is right, except one that begins with a zero. */
export const Default: Story = {
  render: function Render(args) {
    const [state, setState] = useState<"open" | "checking" | "wrong" | "right">("open");
    return (
      <PinPad
        {...args}
        label={state === "right" ? "Welcome back" : undefined}
        loading={state === "checking"}
        error={state === "wrong" && "That PIN isn't right."}
        onValueChange={() => setState("open")}
        onComplete={async (pin) => {
          setState("checking");
          await wait(500);
          setState(isRightCode(pin) ? "right" : "wrong");
        }}
      />
    );
  },
};
export const ShuffledKeys: Story = { args: { shuffle: true } };
export const SixDigits: Story = { args: { length: 6 } };
export const Small: Story = { args: { size: "sm" } };
