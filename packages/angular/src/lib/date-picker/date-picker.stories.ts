import {
  INPUT_SIZES,
  INPUT_VARIANTS,
  addDays,
  getToday,
  getWeekday,
  startOfMonth,
  type DatePreset,
} from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { NexaButton } from "../button/button";
import { NEXA_DIALOG } from "../dialog/dialog";
import { NexaDatePicker } from "./date-picker";

type Args = {
  label: string;
  helperText: string | undefined;
  errorText: string;
  placeholder: string | undefined;
  value: string | null;
  variant: (typeof INPUT_VARIANTS)[number];
  size: (typeof INPUT_SIZES)[number];
  locale: string;
  clearable: boolean;
  openOnClick: boolean;
  typeable: boolean;
  showToday: boolean;
  showWeekNumbers: boolean;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  invalid: boolean;
  fullWidth: boolean;
};

const today = getToday();

const meta: Meta<Args> = {
  title: "Components/DatePicker",
  args: {
    label: "Date",
    helperText: "Type a date or pick one.",
    errorText: "Choose a date first.",
    placeholder: undefined,
    value: null,
    variant: "outline",
    size: "md",
    locale: "en-US",
    clearable: false,
    openOnClick: false,
    typeable: true,
    showToday: false,
    showWeekNumbers: false,
    disabled: false,
    readOnly: false,
    required: false,
    invalid: false,
    fullWidth: false,
  },
  argTypes: {
    variant: { control: "inline-radio", options: INPUT_VARIANTS },
    size: { control: "inline-radio", options: INPUT_SIZES },
    locale: { control: "select", options: ["en-US", "en-GB", "nl-NL", "de-DE", "fr-FR", "es-ES", "ja-JP"] },
    placeholder: { control: "text" },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaDatePicker] },
    template: `<nexa-date-picker [label]="label" [helperText]="helperText" [errorText]="errorText"
      [placeholder]="placeholder" [(value)]="value" [variant]="variant" [size]="size" [locale]="locale"
      [clearable]="clearable" [openOnClick]="openOnClick" [typeable]="typeable" [showToday]="showToday"
      [showWeekNumbers]="showWeekNumbers" [disabled]="disabled" [readOnly]="readOnly" [required]="required"
      [invalid]="invalid" [fullWidth]="fullWidth" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Outline: Story = {};
export const Filled: Story = { args: { variant: "filled" } };
export const Underline: Story = { args: { variant: "underline" } };
export const Invalid: Story = { args: { invalid: true, required: true } };
export const Clearable: Story = { args: { clearable: true, value: today } };
export const Disabled: Story = { args: { disabled: true, value: today } };
export const ReadOnly: Story = { args: { readOnly: true, value: today } };
export const TodayButton: Story = { args: { showToday: true } };
/** Can only be picked: a click anywhere opens the calendar. */
export const PickOnly: Story = {
  args: { typeable: false, placeholder: "Pick a date", helperText: undefined },
};
/** A click opens the calendar, and you can still type. */
export const OpenOnClick: Story = { args: { openOnClick: true } };

export const Sizes: Story = {
  render: () => ({
    props: { sizes: INPUT_SIZES },
    moduleMetadata: { imports: [NexaDatePicker] },
    template: `<div style="display: grid; gap: 1rem">
      @for (size of sizes; track size) {
        <nexa-date-picker [label]="size" [size]="size" [calendarSize]="size" />
      }
    </div>`,
  }),
};

/** The day, month and year in another form. Typing "3 jan 2027" works everywhere. */
export const Formats: Story = {
  render: () => ({
    props: { today },
    moduleMetadata: { imports: [NexaDatePicker] },
    template: `<div style="display: grid; gap: 1rem">
      <nexa-date-picker label="American (default)" [value]="today" />
      <nexa-date-picker label="British" locale="en-GB" [value]="today" />
      <nexa-date-picker label="With the month's name" [format]="{ dateStyle: 'medium' }" [value]="today" />
      <nexa-date-picker label="In full" [format]="{ dateStyle: 'full' }" [value]="today" fullWidth />
    </div>`,
  }),
};

/** No weekends, and only the coming 60 days. */
export const DisabledDays: Story = {
  render: () => ({
    props: {
      today,
      max: addDays(today, 60),
      isWeekend: (date: string) => [0, 6].includes(getWeekday(date)),
    },
    moduleMetadata: { imports: [NexaDatePicker] },
    template: `<nexa-date-picker label="Delivery" helperText="On working days, within 60 days."
      [min]="today" [max]="max" [isDateDisabled]="isWeekend" />`,
  }),
};

export const Range: Story = {
  render: () => ({
    props: { stay: null },
    moduleMetadata: { imports: [NexaDatePicker] },
    template: `<nexa-date-picker label="Stay" mode="range" numberOfMonths="2" clearable [(value)]="stay" />
      <p>Value: {{ stay ? $any(stay).start + " to " + $any(stay).end : "none" }}</p>`,
  }),
};

const presets: DatePreset[] = [
  { label: "Today", value: { start: today, end: today } },
  { label: "Last 7 days", value: { start: addDays(today, -6), end: today } },
  { label: "Last 30 days", value: { start: addDays(today, -29), end: today } },
  { label: "This month", value: { start: startOfMonth(today), end: today } },
];
export const RangeWithPresets: Story = {
  render: () => ({
    props: { today, presets, value: { start: addDays(today, -6), end: today } },
    moduleMetadata: { imports: [NexaDatePicker] },
    template: `<nexa-date-picker label="Report" mode="range" [max]="today" [presets]="presets"
      [(value)]="value" />`,
  }),
};

export const Multiple: Story = {
  render: () => ({
    props: { value: [today, addDays(today, 1), addDays(today, 6)] },
    moduleMetadata: { imports: [NexaDatePicker] },
    template: `<nexa-date-picker label="Days off" placeholder="Pick your days" mode="multiple" maxSelected="5"
      clearable [format]="{ month: 'short', day: 'numeric' }" [(value)]="value" />`,
  }),
};

/** Names of days and months come from `locale`, the other texts from the labels. */
export const DutchTranslation: Story = {
  render: () => ({
    props: {
      labels: { open: "Kies een datum", clear: "Wissen", more: (count: number) => `en nog ${count}` },
      calendarLabels: {
        calendar: "Kalender",
        previousMonth: "Vorige maand",
        nextMonth: "Volgende maand",
        chooseMonth: "kies een andere maand",
        chooseYear: "kies een ander jaar",
      },
    },
    moduleMetadata: { imports: [NexaDatePicker] },
    template: `<p>This example is in Dutch (nl-NL).</p>
      <nexa-date-picker label="Geboortedatum" locale="nl-NL" placeholder="DD-MM-JJJJ" [labels]="labels"
        [calendarLabels]="calendarLabels" />`,
  }),
};

export const InDialog: Story = {
  render: () => ({
    moduleMetadata: { imports: [NexaDatePicker, NEXA_DIALOG, NexaButton] },
    template: `<button nexaButton [nexaDialogTrigger]="dlg">Open dialog</button>
      <nexa-dialog #dlg>
        <h2 nexaDialogTitle>New task</h2>
        <div nexaDialogBody><nexa-date-picker label="Due" fullWidth /></div>
      </nexa-dialog>`,
  }),
};

export const ReactiveForm: Story = {
  render: () => ({
    props: { control: new FormControl<string | null>(null, Validators.required) },
    moduleMetadata: { imports: [NexaDatePicker, ReactiveFormsModule] },
    template: `<nexa-date-picker label="Birthday" helperText="Leave it empty to see the error."
        errorText="We need your birthday." [formControl]="control" />
      <p>Value: {{ control.value ?? "none" }}</p>`,
  }),
};
