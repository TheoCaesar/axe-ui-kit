import { BUTTON_SIZES, BUTTON_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CopyButton, type CopyButtonProps } from "./copy-button";

const meta = {
  title: "Components/Copy button",
  component: CopyButton,
  args: {
    value: "pnpm add @nexa-ui/react",
    variant: "secondary",
    size: "md",
    iconOnly: false,
    timeout: 2000,
  },
  argTypes: {
    variant: { control: "inline-radio", options: BUTTON_VARIANTS },
    size: { control: "inline-radio", options: BUTTON_SIZES },
  },
} satisfies Meta<CopyButtonProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const IconAndText: Story = {};
/** The name for screen readers stays: "Copy the link". */
export const IconOnly: Story = { args: { iconOnly: true, labels: { copy: "Copy the link" } } };
export const NextToCode: Story = {
  args: { iconOnly: true, size: "sm", variant: "ghost" },
  render: (args) => (
    <div
      style={{
        display: "flex",
        gap: 16,
        alignItems: "center",
        padding: "6px 6px 6px 16px",
        borderRadius: "var(--nexa-radius-md)",
        background: "var(--nexa-color-panel)",
      }}
    >
      <code>pnpm add @nexa-ui/react</code>
      <CopyButton {...args} />
    </div>
  ),
};
/** A function runs when the button is pressed, so you always copy the latest. */
export const TextMadeWhenPressed: Story = {
  args: { value: () => new Date().toLocaleTimeString(), labels: { copy: "Copy the time" } },
};
