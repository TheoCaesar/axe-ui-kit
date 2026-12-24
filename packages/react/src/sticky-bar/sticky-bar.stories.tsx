import { STICKY_BAR_ALIGNS, STICKY_BAR_PLACEMENTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../button/button";
import { Input } from "../input/input";
import { StickyBar, type StickyBarProps } from "./sticky-bar";

const meta = {
  title: "Components/Sticky bar",
  component: StickyBar,
  args: { placement: "bottom", align: "between", floating: false, hideOnScroll: false, bordered: false },
  argTypes: {
    placement: { control: "inline-radio", options: STICKY_BAR_PLACEMENTS },
    align: { control: "inline-radio", options: STICKY_BAR_ALIGNS },
  },
  parameters: { layout: "padded" },
} satisfies Meta<StickyBarProps>;

export default meta;
type Story = StoryObj<typeof meta>;

const labels = [
  "Name",
  "Street",
  "City",
  "Country",
  "Phone",
  "Company",
  "Tax number",
  "Website",
  "Language",
  "Notes",
];
function FormDemo(args: StickyBarProps) {
  const [saved, setSaved] = useState(false);
  const bar = (
    <StickyBar {...args}>
      <span>{saved ? "Everything is saved" : "You have changes that are not saved"}</span>
      <span style={{ display: "flex", gap: 8 }}>
        <Button variant="secondary" onClick={() => setSaved(false)}>
          Cancel
        </Button>
        <Button onClick={() => setSaved(true)}>Save</Button>
      </span>
    </StickyBar>
  );
  return (
    <div style={{ maxWidth: 560, margin: "0 auto" }}>
      {args.placement === "top" && bar}
      <div style={{ display: "grid", gap: 20, padding: "16px 0" }}>
        {labels.map((label) => (
          <Input key={label} label={label} fullWidth />
        ))}
      </div>
      {args.placement !== "top" && bar}
      <p>The end of the page. The bar is back in its own place here.</p>
    </div>
  );
}
export const BelowAForm: Story = { render: (args) => <FormDemo {...args} /> };
export const Floating: Story = { args: { floating: true }, render: BelowAForm.render };
/** Goes away while you scroll down, and comes back while you scroll up. */
export const HidesWhileScrolling: Story = {
  args: { placement: "top", hideOnScroll: true },
  render: BelowAForm.render,
};
