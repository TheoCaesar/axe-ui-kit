import { BUTTON_SIZES, BUTTON_VARIANTS, MORE_BUTTON_ORIENTATIONS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { MenuItem, MenuSeparator } from "../menu/menu";
import { BackButton, CloseButton, MoreButton, type MoreButtonProps } from "./utility-buttons";

const meta = {
  title: "Components/Utility buttons",
  component: MoreButton,
  args: { label: "More actions", variant: "secondary", size: "md", orientation: "horizontal" },
  argTypes: {
    variant: { control: "inline-radio", options: BUTTON_VARIANTS },
    size: { control: "inline-radio", options: BUTTON_SIZES },
    orientation: { control: "inline-radio", options: MORE_BUTTON_ORIENTATIONS },
  },
} satisfies Meta<MoreButtonProps>;

export default meta;
type Story = StoryObj<typeof meta>;

function MoreDemo(args: MoreButtonProps) {
  const [last, setLast] = useState("nothing yet");
  return (
    <div style={{ display: "grid", gap: 12, justifyItems: "center" }}>
      <MoreButton {...args}>
        <MenuItem onClick={() => setLast("Rename")}>Rename</MenuItem>
        <MenuItem onClick={() => setLast("Duplicate")}>Duplicate</MenuItem>
        <MenuSeparator />
        <MenuItem color="danger" onClick={() => setLast("Delete")}>
          Delete
        </MenuItem>
      </MoreButton>
      <span>You chose: {last}</span>
    </div>
  );
}
/** Three dots that open a Menu. */
export const More: Story = { render: (args) => <MoreDemo {...args} /> };

/** A button goes one page back; with `href` it is a link to the page you say. */
export const Back: Story = {
  render: ({ variant, size }) => (
    <div style={{ display: "flex", gap: 12 }}>
      <BackButton variant={variant} size={size} />
      <BackButton variant={variant} size={size} iconOnly />
      <BackButton variant={variant} size={size} href="#orders">
        All orders
      </BackButton>
    </div>
  ),
};

function CloseDemo({ variant, size }: Pick<MoreButtonProps, "variant" | "size">) {
  const [open, setOpen] = useState(true);
  if (!open) return <button onClick={() => setOpen(true)}>Show the box again</button>;
  return (
    <div
      style={{
        display: "flex",
        gap: 24,
        alignItems: "center",
        padding: "12px 12px 12px 20px",
        borderRadius: "var(--nexa-radius-lg)",
        background: "var(--nexa-color-panel)",
      }}
    >
      A box of your own
      <CloseButton label="Close the box" variant={variant} size={size} onClick={() => setOpen(false)} />
    </div>
  );
}
export const Close: Story = { render: (args) => <CloseDemo {...args} /> };
