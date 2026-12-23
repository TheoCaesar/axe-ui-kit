import { INPUT_SIZES, INPUT_VARIANTS, TIME_PICKER_VIEWS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { TimePicker } from "./time-picker";

const meta = {
  title: "Components/TimePicker",
  component: TimePicker,
  args: {
    label: "Start",
    helperText: "Type a time or pick one.",
    errorText: "Choose a time first.",
    defaultValue: "09:30",
    view: "columns",
    variant: "outline",
    size: "md",
    locale: "en-US",
    showSeconds: false,
    showNow: false,
    clearable: false,
    openOnClick: false,
    typeable: true,
    disabled: false,
    readOnly: false,
    required: false,
    invalid: false,
    fullWidth: false,
  },
  argTypes: {
    variant: { control: "inline-radio", options: INPUT_VARIANTS },
    size: { control: "inline-radio", options: INPUT_SIZES },
    view: { control: "inline-radio", options: TIME_PICKER_VIEWS },
    hourCycle: { control: "inline-radio", options: [12, 24] },
    locale: { control: "select", options: ["en-US", "en-GB", "nl-NL", "de-DE", "ko-KR"] },
  },
} satisfies Meta<typeof TimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Outline: Story = {};
export const Filled: Story = { args: { variant: "filled" } };
export const Underline: Story = { args: { variant: "underline" } };
export const Empty: Story = { args: { defaultValue: null, clearable: true } };
export const Invalid: Story = { args: { defaultValue: null, invalid: true, required: true } };
export const Disabled: Story = { args: { disabled: true } };
export const Open: Story = { args: { defaultOpen: true, step: 5, showNow: true } };
export const Hours24: Story = {
  args: { locale: "nl-NL", showSeconds: true, defaultValue: "21:05:30", defaultOpen: true },
};
export const List: Story = {
  args: {
    label: "Appointment",
    helperText: "Lunch is from 12 to 1.",
    view: "list",
    min: "09:00",
    max: "17:00",
    isTimeDisabled: (time) => time >= "12:00" && time < "13:00",
    defaultOpen: true,
  },
};
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 16, justifyItems: "start" }}>
      {INPUT_SIZES.map((size) => (
        <TimePicker key={size} {...args} size={size} label={`Size ${size}`} helperText={undefined} />
      ))}
    </div>
  ),
};
