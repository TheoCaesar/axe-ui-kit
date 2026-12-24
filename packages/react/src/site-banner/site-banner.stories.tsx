import { SITE_BANNER_ALIGNS, SITE_BANNER_COLORS, SITE_BANNER_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../button/button";
import { Link } from "../link/link";
import { SiteBanner, type SiteBannerProps } from "./site-banner";

const meta = {
  title: "Components/Site banner",
  component: SiteBanner,
  args: {
    children: "Version 2 is out, with 33 new components.",
    action: (
      <Link href="#news" color="inherit">
        See what is new
      </Link>
    ),
    color: "primary",
    variant: "solid",
    align: "center",
    closable: true,
    sticky: false,
    bordered: false,
  },
  argTypes: {
    color: { control: "select", options: SITE_BANNER_COLORS },
    variant: { control: "inline-radio", options: SITE_BANNER_VARIANTS },
    align: { control: "inline-radio", options: SITE_BANNER_ALIGNS },
  },
  parameters: { layout: "fullscreen" },
} satisfies Meta<SiteBannerProps>;

export default meta;
type Story = StoryObj<typeof meta>;

function Demo(args: SiteBannerProps) {
  const [round, setRound] = useState(0);
  return (
    <>
      <SiteBanner key={round} {...args} />
      <div style={{ padding: 24 }}>
        <Button variant="secondary" onClick={() => setRound((old) => old + 1)}>
          Show it again
        </Button>
      </div>
    </>
  );
}
export const Default: Story = { render: (args) => <Demo {...args} /> };
export const Colors: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 12, padding: "12px 0" }}>
      {SITE_BANNER_VARIANTS.flatMap((variant) =>
        SITE_BANNER_COLORS.map((color) => (
          <SiteBanner key={variant + color} {...args} variant={variant} color={color}>
            {color}, {variant}
          </SiteBanner>
        )),
      )}
    </div>
  ),
};
