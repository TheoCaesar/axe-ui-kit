import { KBD_SIZES, KBD_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Kbd, type KbdProps } from "./kbd";

const meta = {
  title: "Components/Kbd",
  component: Kbd,
  args: { keys: "mod+k", size: "md", variant: "raised", bordered: false },
  argTypes: {
    size: { control: "inline-radio", options: KBD_SIZES },
    variant: { control: "inline-radio", options: KBD_VARIANTS },
  },
} satisfies Meta<KbdProps>;

export default meta;
type Story = StoryObj<typeof meta>;

/** "mod" is ⌘ on a Mac and Ctrl elsewhere. */
export const Shortcut: Story = {};
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 16 }}>
      {KBD_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "flex", gap: 16, alignItems: "center" }}>
          {KBD_SIZES.map((size) => (
            <Kbd key={size} {...args} keys="mod+shift+p" variant={variant} size={size} />
          ))}
        </div>
      ))}
    </div>
  ),
};
export const InText: Story = {
  render: (args) => (
    <p>
      Press{" "}
      <Kbd {...args} keys={undefined}>
        Esc
      </Kbd>{" "}
      to close, or <Kbd {...args} keys="mod+enter" /> to send.
    </p>
  ),
};
