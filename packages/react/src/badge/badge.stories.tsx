import type { Meta, StoryObj } from "@storybook/react-vite";
import { BADGE_COLORS, BADGE_OVERLAPS, BADGE_PLACEMENTS, BADGE_SIZES, BADGE_VARIANTS } from "@nexa-ui/core";
import { useState } from "react";
import { Button } from "../button/button";
import { Badge, BadgeAnchor } from "./badge";

const meta = {
  title: "Components/Badge",
  component: Badge,
  args: { children: "Beta" },
  argTypes: {
    variant: { control: "select", options: BADGE_VARIANTS },
    color: { control: "select", options: BADGE_COLORS },
    size: { control: "select", options: BADGE_SIZES },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Every colour in every variant. */
export const Matrix: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 12 }}>
      {BADGE_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "flex", gap: 8 }}>
          {BADGE_COLORS.map((color) => (
            <Badge key={color} variant={variant} color={color}>
              {color}
            </Badge>
          ))}
        </div>
      ))}
    </div>
  ),
};
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      {BADGE_SIZES.map((size) => (
        <Badge key={size} {...args} size={size} color="primary">
          Size {size}
        </Badge>
      ))}
    </div>
  ),
};
export const Pill: Story = { args: { pill: true, color: "info", children: "12 new" } };

const BellIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </svg>
);

const Circle = () => (
  <span
    style={{
      display: "inline-block",
      width: 40,
      height: 40,
      borderRadius: "50%",
      background: "var(--nexa-color-primary-subtle)",
    }}
  />
);

/** A count on an icon button; the label gives screen readers the meaning of the number. */
export const OnAnIcon: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 32 }}>
      {[3, 42, 150].map((n) => (
        <BadgeAnchor key={n} content={n} label={`${n} notifications`}>
          <Button iconOnly variant="ghost" aria-label="Notifications">
            <BellIcon />
          </Button>
        </BadgeAnchor>
      ))}
    </div>
  ),
};
export const Placements: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 32 }}>
      {BADGE_PLACEMENTS.map((placement) => (
        <BadgeAnchor
          key={placement}
          content={placement.replace("-", " ")}
          placement={placement}
          color="primary"
        >
          <Circle />
        </BadgeAnchor>
      ))}
    </div>
  ),
};
export const Overlap: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 32 }}>
      {BADGE_OVERLAPS.map((overlap) => (
        <BadgeAnchor key={overlap} dot overlap={overlap} color="success" label="Online">
          <Circle />
        </BadgeAnchor>
      ))}
    </div>
  ),
};

function ToggleDemo() {
  const [count, setCount] = useState(1);
  return (
    <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
      <BadgeAnchor content={count} max={9} label={`${count} items in cart`}>
        <Circle />
      </BadgeAnchor>
      <Button size="sm" onClick={() => setCount((c) => c + 1)}>
        Add
      </Button>
      <Button size="sm" variant="secondary" onClick={() => setCount(0)}>
        Clear
      </Button>
    </div>
  );
}

/** Max 9 (shows "9+"); clearing to 0 animates the badge away. */
export const MaxAndZero: Story = { render: () => <ToggleDemo /> };

/** Without and with `bordered`. You rarely need it: the colour is enough on most pages. */
export const Bordered: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
      {[false, true].map((bordered) => (
        <Badge key={String(bordered)} bordered={bordered} color="success">
          Paid
        </Badge>
      ))}
    </div>
  ),
};
