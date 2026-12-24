import { BUTTON_VARIANTS, LINK_COLORS, LINK_UNDERLINES } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../button/button";
import { Link, LinkButton, type LinkProps } from "./link";

const meta = {
  title: "Components/Link",
  component: Link,
  args: { href: "#prices", children: "See our prices", external: false, disabled: false },
  argTypes: {
    color: { control: "inline-radio", options: LINK_COLORS },
    underline: { control: "inline-radio", options: LINK_UNDERLINES },
  },
} satisfies Meta<LinkProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** In a sentence, keep the line: colour alone doesn't tell everybody that it is a link. */
export const InText: Story = {
  render: (args) => (
    <p style={{ maxWidth: 420, lineHeight: 1.6 }}>
      You can change your plan at any time. <Link {...args} /> or read{" "}
      <Link {...args} external href="https://example.com">
        how billing works
      </Link>
      .
    </p>
  ),
};
export const ColorsAndUnderlines: Story = {
  render: (args) => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, auto)", gap: "12px 32px" }}>
      {LINK_COLORS.flatMap((color) =>
        LINK_UNDERLINES.map((underline) => (
          <Link key={color + underline} {...args} color={color} underline={underline}>
            {color}, {underline}
          </Link>
        )),
      )}
    </div>
  ),
};
/** `LinkButton` looks like a Button and goes to a page. A Button does something on this page. */
export const LooksLikeAButton: Story = {
  render: ({ disabled }) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
      {BUTTON_VARIANTS.map((variant) => (
        <LinkButton key={variant} href="#start" variant={variant} disabled={disabled}>
          {variant} link
        </LinkButton>
      ))}
      <Button>A real button</Button>
    </div>
  ),
};
