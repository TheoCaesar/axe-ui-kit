import { INLINE_EDIT_SIZES } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { InlineEdit, type InlineEditProps } from "./inline-edit";

const meta = {
  title: "Components/Inline edit",
  component: InlineEdit,
  args: {
    label: "Project name",
    defaultValue: "Summer campaign",
    placeholder: "No name yet",
    size: "md",
    multiline: false,
    buttons: true,
    saveOnBlur: true,
    disabled: false,
    fullWidth: false,
  },
  argTypes: { size: { control: "inline-radio", options: INLINE_EDIT_SIZES } },
} satisfies Meta<InlineEditProps>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Press the text. Enter saves, Escape cancels. */
export const Default: Story = {};
export const ATitle: Story = { args: { size: "lg" } };
/** Enter starts a new line, and Ctrl+Enter saves. */
export const SeveralLines: Story = {
  args: {
    label: "Description",
    multiline: true,
    fullWidth: true,
    defaultValue: "Posters for the station.\nReady in June.",
    style: { width: 360 },
  },
};
/** Empty the field and press Enter. */
export const WithACheck: Story = {
  args: { validate: (value) => (value.trim() ? null : "Give the project a name") },
};
export const Empty: Story = { args: { defaultValue: "" } };
