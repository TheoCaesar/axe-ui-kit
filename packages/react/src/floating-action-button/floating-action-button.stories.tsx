import { BACK_ICON_PATH, FAB_COLORS, FAB_PLACEMENTS, FAB_SIZES } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { PathIcon } from "../utils/icon";
import { FloatingActionButton, type FloatingActionButtonProps } from "./floating-action-button";

const icons = {
  photo: "M3 6h18v13H3zM8 12h.01M21 16l-5-5-8 8",
  file: "M14 3H6v18h12V7zM14 3v4h4",
  note: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4",
};
const meta = {
  title: "Components/Floating action button",
  component: FloatingActionButton,
  args: {
    label: "New note",
    color: "primary",
    size: "md",
    placement: "bottom-end",
    position: "fixed",
    extended: false,
  },
  argTypes: {
    color: { control: "inline-radio", options: FAB_COLORS },
    size: { control: "inline-radio", options: FAB_SIZES },
    placement: { control: "select", options: FAB_PLACEMENTS },
  },
} satisfies Meta<FloatingActionButtonProps>;

export default meta;
type Story = StoryObj<typeof meta>;

function Demo({ more = false, ...args }: FloatingActionButtonProps & { more?: boolean }) {
  const [last, setLast] = useState("nothing yet");
  const action = (label: string, icon: string) => ({
    label,
    icon: <PathIcon d={icon} />,
    onClick: () => setLast(label),
  });
  return (
    <>
      <p>You pressed: {last}</p>
      <FloatingActionButton
        {...args}
        onClick={more ? undefined : () => setLast(args.label)}
        actions={
          more
            ? [action("Photo", icons.photo), action("File", icons.file), action("Note", icons.note)]
            : undefined
        }
      />
    </>
  );
}
export const OneAction: Story = { render: (args) => <Demo {...args} /> };
export const WithText: Story = { args: { extended: true }, render: OneAction.render };
/** Press it, or use the arrow keys. */
export const MoreActions: Story = { args: { label: "Add" }, render: (args) => <Demo {...args} more /> };
export const Colors: Story = {
  args: { position: "static" },
  render: (args) => (
    <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
      {FAB_COLORS.map((color) => (
        <FloatingActionButton key={color} {...args} color={color} label={color} />
      ))}
      <FloatingActionButton {...args} label="Your own icon" icon={<PathIcon d={BACK_ICON_PATH} />} />
    </div>
  ),
};
