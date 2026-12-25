import { INPUT_SIZES, INPUT_VARIANTS, TAGS_POSITIONS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { TagsInput } from "./tags-input";

const meta = {
  title: "Components/TagsInput",
  component: TagsInput,
  args: {
    label: "Skills",
    helperText: "Press Enter or type a comma after each one.",
    errorText: "Add at least one skill.",
    placeholder: "Add a skill",
    defaultValue: ["React", "Angular"],
    variant: "outline",
    size: "md",
    tagsPosition: "inside",
    clearable: false,
    addOnBlur: false,
    allowDuplicates: false,
    disabled: false,
    readOnly: false,
    required: false,
    invalid: false,
    fullWidth: false,
  },
  argTypes: {
    tagsPosition: { control: "inline-radio", options: TAGS_POSITIONS },
    variant: { control: "inline-radio", options: INPUT_VARIANTS },
    size: { control: "inline-radio", options: INPUT_SIZES },
  },
} satisfies Meta<typeof TagsInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Outline: Story = {};
export const Filled: Story = { args: { variant: "filled" } };
export const Underline: Story = { args: { variant: "underline" } };
/** The field keeps its height, however many tags there are. */
export const TagsBelow: Story = { args: { tagsPosition: "below" } };
export const Empty: Story = { args: { defaultValue: [] } };
export const Limit: Story = { args: { max: 3, clearable: true } };
export const Invalid: Story = { args: { defaultValue: [], invalid: true, required: true } };
export const Disabled: Story = { args: { disabled: true } };
export const ReadOnly: Story = { args: { readOnly: true } };
export const Addresses: Story = {
  args: {
    label: "Invite people",
    helperText: "Paste a whole list if you like.",
    placeholder: "name@example.com",
    defaultValue: ["zoe@example.com"],
    fullWidth: true,
    delimiters: [",", ";", " "],
    transform: (tag) => tag.toLowerCase(),
    validate: (tag) => /^\S+@\S+\.\S+$/.test(tag) || `${tag} is not an email address`,
  },
};
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 16, justifyItems: "start" }}>
      {INPUT_SIZES.map((size) => (
        <TagsInput key={size} {...args} size={size} label={`Size ${size}`} helperText={undefined} />
      ))}
    </div>
  ),
};
