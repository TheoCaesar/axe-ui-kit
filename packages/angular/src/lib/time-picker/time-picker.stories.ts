import { INPUT_SIZES, INPUT_VARIANTS, TIME_PICKER_VIEWS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaTimePicker } from "./time-picker";

type Args = {
  label: string;
  helperText: string;
  errorText: string;
  value: string | null;
  step: number | undefined;
  view: (typeof TIME_PICKER_VIEWS)[number];
  locale: string;
  variant: (typeof INPUT_VARIANTS)[number];
  size: (typeof INPUT_SIZES)[number];
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  invalid: boolean;
  fullWidth: boolean;
  showSeconds: boolean;
  showNow: boolean;
  clearable: boolean;
  openOnClick: boolean;
  typeable: boolean;
  open: boolean;
};

const meta: Meta<Args> = {
  title: "Components/TimePicker",
  args: {
    label: "Start",
    helperText: "Type a time or pick one.",
    errorText: "Choose a time first.",
    value: "09:30",
    step: undefined,
    view: "columns",
    locale: "en-US",
    variant: "outline",
    size: "md",
    disabled: false,
    readOnly: false,
    required: false,
    invalid: false,
    fullWidth: false,
    showSeconds: false,
    showNow: false,
    clearable: false,
    openOnClick: false,
    typeable: true,
    open: false,
  },
  argTypes: {
    variant: { control: "inline-radio", options: INPUT_VARIANTS },
    size: { control: "inline-radio", options: INPUT_SIZES },
    view: { control: "inline-radio", options: TIME_PICKER_VIEWS },
    locale: { control: "select", options: ["en-US", "en-GB", "nl-NL", "de-DE", "ko-KR"] },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaTimePicker] },
    template: `<nexa-time-picker [label]="label" [helperText]="helperText" [errorText]="errorText" [value]="value" [step]="step" [view]="view" [locale]="locale" [variant]="variant" [size]="size" [disabled]="disabled" [readOnly]="readOnly" [required]="required" [invalid]="invalid" [fullWidth]="fullWidth" [showSeconds]="showSeconds" [showNow]="showNow" [clearable]="clearable" [openOnClick]="openOnClick" [typeable]="typeable" [open]="open" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Outline: Story = {};
export const Filled: Story = { args: { variant: "filled" } };
export const Underline: Story = { args: { variant: "underline" } };
export const Empty: Story = { args: { value: null, clearable: true } };
export const Invalid: Story = { args: { value: null, invalid: true, required: true } };
export const Disabled: Story = { args: { disabled: true } };
export const Open: Story = { args: { open: true, step: 5, showNow: true } };
export const Hours24: Story = { args: { locale: "nl-NL", showSeconds: true, value: "21:05:30", open: true } };
export const List: Story = {
  render: () => ({
    props: { isLunch: (time: string) => time >= "12:00" && time < "13:00" },
    moduleMetadata: { imports: [NexaTimePicker] },
    template: `<nexa-time-picker label="Appointment" helperText="Lunch is from 12 to 1." view="list" min="09:00" max="17:00" value="09:30" open [isTimeDisabled]="isLunch" />`,
  }),
};
export const Sizes: Story = {
  render: (args) => ({
    props: { ...args, sizes: INPUT_SIZES },
    moduleMetadata: { imports: [NexaTimePicker] },
    template: `<div style="display: grid; gap: 16px; justify-items: start">
      @for (one of sizes; track one) {
        <nexa-time-picker [errorText]="errorText" [value]="value" [step]="step" [view]="view" [locale]="locale" [variant]="variant" [disabled]="disabled" [readOnly]="readOnly" [required]="required" [invalid]="invalid" [fullWidth]="fullWidth" [showSeconds]="showSeconds" [showNow]="showNow" [clearable]="clearable" [openOnClick]="openOnClick" [typeable]="typeable" [open]="open" [size]="one" [label]="'Size ' + one" />
      }
    </div>`,
  }),
};
