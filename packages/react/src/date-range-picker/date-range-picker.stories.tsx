import { DATE_RANGE_PRESETS, INPUT_SIZES, INPUT_VARIANTS, addDays, getToday } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { DateRangePicker } from "./date-range-picker";

const today = getToday();

const meta = {
  title: "Components/DateRangePicker",
  component: DateRangePicker,
  args: {
    label: "Period",
    helperText: "Type two dates or pick them.",
    errorText: "Choose a period first.",
    variant: "outline",
    size: "md",
    locale: "en-US",
    numberOfMonths: 2,
    clearable: false,
    disabled: false,
    readOnly: false,
    required: false,
    invalid: false,
    fullWidth: false,
  },
  argTypes: {
    variant: { control: "inline-radio", options: INPUT_VARIANTS },
    size: { control: "inline-radio", options: INPUT_SIZES },
    locale: { control: "select", options: ["en-US", "en-GB", "nl-NL", "de-DE", "ja-JP"] },
  },
} satisfies Meta<typeof DateRangePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Outline: Story = {};
export const Filled: Story = { args: { variant: "filled" } };
export const Chosen: Story = {
  args: { clearable: true, defaultValue: { start: addDays(today, -6), end: today } },
};
export const Invalid: Story = { args: { invalid: true, required: true } };
export const Disabled: Story = { args: { disabled: true } };
export const Open: Story = {
  parameters: { layout: "padded" },
  args: { defaultOpen: true, defaultValue: { start: addDays(today, -6), end: today } },
};
export const EveryPreset: Story = {
  parameters: { layout: "padded" },
  args: { presets: DATE_RANGE_PRESETS, defaultOpen: true },
};
export const HotelStay: Story = {
  args: { label: "Stay", helperText: "At least two nights.", presets: [], min: today, minDays: 3 },
};
