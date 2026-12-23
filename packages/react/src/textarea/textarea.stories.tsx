import type { Meta, StoryObj } from "@storybook/react-vite";
import { TEXTAREA_RESIZE, TEXTAREA_SIZES, TEXTAREA_VARIANTS } from "@nexa-ui/core";
import { Textarea } from "./textarea";

const meta = {
  title: "Components/Textarea",
  component: Textarea,
  args: { label: "Comment", placeholder: "Write something…" },
  argTypes: {
    variant: { control: "select", options: TEXTAREA_VARIANTS },
    size: { control: "select", options: TEXTAREA_SIZES },
    resize: { control: "select", options: TEXTAREA_RESIZE },
  },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 16 }}>
      {TEXTAREA_VARIANTS.map((variant) => (
        <Textarea key={variant} {...args} variant={variant} label={variant} />
      ))}
    </div>
  ),
};
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 16 }}>
      {TEXTAREA_SIZES.map((size) => (
        <Textarea key={size} {...args} size={size} label={`Size ${size}`} rows={2} />
      ))}
    </div>
  ),
};
export const WithHelperText: Story = { args: { helperText: "Markdown is supported." } };
export const CharacterCount: Story = {
  args: { maxLength: 280, showCount: true, helperText: "Keep it short." },
};
/** Grows with the text from 2 to 6 lines, then scrolls. Type a few lines to see it. */
export const AutoResize: Story = {
  args: {
    autoResize: true,
    rows: 2,
    maxRows: 6,
    helperText: "Grows up to 6 lines.",
  },
};
export const NoResizeHandle: Story = { args: { resize: "none" } };
export const Invalid: Story = {
  args: { invalid: true, required: true, errorText: "Please write at least 10 characters." },
};
export const Disabled: Story = { args: { disabled: true, defaultValue: "Can't edit this." } };
export const ReadOnly: Story = { args: { readOnly: true, defaultValue: "Read, but not edit." } };
export const FullWidth: Story = {
  args: { fullWidth: true },
  parameters: { layout: "padded" },
};
