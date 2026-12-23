import {
  DATE_RANGE_DEFAULT_PRESETS,
  DATE_RANGE_PRESETS,
  INPUT_SIZES,
  INPUT_VARIANTS,
  addDays,
  getToday,
  type DateRange,
  type DateRangePresetName,
} from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaDateRangePicker } from "./date-range-picker";

type Args = {
  label: string;
  helperText: string;
  errorText: string;
  value: DateRange | null;
  presets: readonly DateRangePresetName[];
  locale: string;
  numberOfMonths: number;
  variant: (typeof INPUT_VARIANTS)[number];
  size: (typeof INPUT_SIZES)[number];
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  invalid: boolean;
  fullWidth: boolean;
  clearable: boolean;
  open: boolean;
};

const today = getToday();

const meta: Meta<Args> = {
  title: "Components/DateRangePicker",
  args: {
    label: "Period",
    helperText: "Type two dates or pick them.",
    errorText: "Choose a period first.",
    value: null,
    presets: DATE_RANGE_DEFAULT_PRESETS,
    locale: "en-US",
    numberOfMonths: 2,
    variant: "outline",
    size: "md",
    disabled: false,
    readOnly: false,
    required: false,
    invalid: false,
    fullWidth: false,
    clearable: false,
    open: false,
  },
  argTypes: {
    variant: { control: "inline-radio", options: INPUT_VARIANTS },
    size: { control: "inline-radio", options: INPUT_SIZES },
    locale: { control: "select", options: ["en-US", "en-GB", "nl-NL", "de-DE", "ja-JP"] },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaDateRangePicker] },
    template: `<nexa-date-range-picker [label]="label" [helperText]="helperText" [errorText]="errorText" [value]="value" [presets]="presets" [locale]="locale" [numberOfMonths]="numberOfMonths" [variant]="variant" [size]="size" [disabled]="disabled" [readOnly]="readOnly" [required]="required" [invalid]="invalid" [fullWidth]="fullWidth" [clearable]="clearable" [open]="open" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Outline: Story = {};
export const Filled: Story = { args: { variant: "filled" } };
export const Chosen: Story = { args: { clearable: true, value: { start: addDays(today, -6), end: today } } };
export const Invalid: Story = { args: { invalid: true, required: true } };
export const Disabled: Story = { args: { disabled: true } };
export const Open: Story = {
  parameters: { layout: "padded" },
  args: { open: true, value: { start: addDays(today, -6), end: today } },
};
export const EveryPreset: Story = {
  parameters: { layout: "padded" },
  args: { presets: DATE_RANGE_PRESETS, open: true },
};
export const HotelStay: Story = {
  render: () => ({
    props: { today },
    moduleMetadata: { imports: [NexaDateRangePicker] },
    template: `<nexa-date-range-picker label="Stay" helperText="At least two nights." [presets]="[]" [min]="today" minDays="3" />`,
  }),
};
