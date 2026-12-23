import { FLOATING_PLACEMENTS, TOOLTIP_SIZES, TOOLTIP_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../button/button";
import { Tooltip } from "./tooltip";

const meta = {
  title: "Components/Tooltip",
  component: Tooltip,
  args: {
    content: "Saves your work (Ctrl+S)",
    children: <Button>Save</Button>,
    placement: "top",
    variant: "inverse",
    size: "md",
    arrow: true,
    interactive: true,
    disabled: false,
    openDelay: 500,
    closeDelay: 120,
  },
  argTypes: {
    placement: { control: "select", options: FLOATING_PLACEMENTS },
    variant: { control: "inline-radio", options: TOOLTIP_VARIANTS },
    size: { control: "inline-radio", options: TOOLTIP_SIZES },
    children: { control: false },
  },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Surface: Story = { args: { variant: "surface" } };
export const Small: Story = { args: { size: "sm" } };
export const WithoutArrow: Story = { args: { arrow: false } };

export const Placements: Story = {
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 9rem)", gap: 12 }}>
      {FLOATING_PLACEMENTS.map((placement) => (
        <Tooltip key={placement} content={`On the ${placement}`} placement={placement}>
          <Button variant="secondary">{placement}</Button>
        </Tooltip>
      ))}
    </div>
  ),
};

/** Move along the toolbar: the first tooltip waits, the next ones open at once. */
export const Toolbar: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 4 }}>
      {["Bold", "Italic", "Underline"].map((name) => (
        <Tooltip key={name} content={name} relationship="label">
          <Button variant="secondary">{name[0]}</Button>
        </Tooltip>
      ))}
    </div>
  ),
};

/** A disabled button sends no events, so the tooltip goes on a focusable span around it. */
export const OnDisabledButton: Story = {
  render: () => (
    <Tooltip content="You need edit rights to publish">
      <span tabIndex={0} style={{ display: "inline-block" }}>
        <Button disabled>Publish</Button>
      </span>
    </Tooltip>
  ),
};

function ControlledDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ display: "grid", gap: 40, justifyItems: "center" }}>
      <Tooltip content="Controlled by the button below" open={open} onOpenChange={setOpen}>
        <Button variant="secondary">Target</Button>
      </Tooltip>
      <Button onClick={() => setOpen(!open)}>{open ? "Hide" : "Show"} the tooltip</Button>
    </div>
  );
}
export const Controlled: Story = { render: () => <ControlledDemo /> };
