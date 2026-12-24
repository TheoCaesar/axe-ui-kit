import { COLLAPSIBLE_CHEVRON_POSITIONS, COLLAPSIBLE_SIZES, COLLAPSIBLE_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Collapsible, type CollapsibleProps } from "./collapsible";

const text =
  "We send your order within two working days. You get a mail with a link, so you can see where it is.";
const box = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
    <path d="M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8" />
  </svg>
);

const meta = {
  title: "Components/Collapsible",
  component: Collapsible,
  args: {
    label: "Shipping",
    children: text,
    variant: "plain",
    size: "md",
    chevronPosition: "end",
    inline: false,
    bordered: false,
    disabled: false,
    style: { width: 380 },
  },
  argTypes: {
    variant: { control: "inline-radio", options: COLLAPSIBLE_VARIANTS },
    size: { control: "inline-radio", options: COLLAPSIBLE_SIZES },
    chevronPosition: { control: "inline-radio", options: COLLAPSIBLE_CHEVRON_POSITIONS },
  },
} satisfies Meta<CollapsibleProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TextOnly: Story = {
  args: { label: "Show details", openLabel: "Hide details" },
};
/** `inline`: the button is as wide as its text, for a small "show more" in a page. */
export const ArrowNextToTheText: Story = {
  args: { label: "Show details", openLabel: "Hide details", inline: true },
};
export const TextWithIcon: Story = {
  args: { icon: box, description: "Two working days", variant: "subtle" },
};
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 20 }}>
      {COLLAPSIBLE_VARIANTS.map((variant) => (
        <Collapsible key={variant} {...args} variant={variant} label={variant} icon={box} defaultOpen />
      ))}
    </div>
  ),
};
