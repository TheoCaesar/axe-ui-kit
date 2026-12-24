import { CALENDAR_SIZES, addDays, getToday, getWeekday, type CalendarMode } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { NexaCalendar, NexaCalendarDay } from "./calendar";

type Args = {
  mode: CalendarMode;
  value: unknown;
  size: (typeof CALENDAR_SIZES)[number];
  locale: string;
  numberOfMonths: number;
  showOutsideDays: boolean | undefined;
  fixedWeeks: boolean;
  showWeekNumbers: boolean;
  showToday: boolean;
  disabled: boolean;
  readOnly: boolean;
  min: string | undefined;
  max: string | undefined;
  minDays: number | undefined;
  maxDays: number | undefined;
  defaultMonth: string | undefined;
  isDateDisabled: ((date: string) => boolean) | undefined;
};

const today = getToday();

const meta: Meta<Args> = {
  title: "Components/Calendar",
  args: {
    mode: "single",
    value: today,
    size: "md",
    locale: "en-US",
    numberOfMonths: 1,
    showOutsideDays: undefined,
    fixedWeeks: false,
    showWeekNumbers: false,
    showToday: false,
    disabled: false,
    readOnly: false,
    min: undefined,
    max: undefined,
    minDays: undefined,
    maxDays: undefined,
    defaultMonth: undefined,
    isDateDisabled: undefined,
  },
  argTypes: {
    mode: { control: false },
    value: { control: false },
    size: { control: "inline-radio", options: CALENDAR_SIZES },
    locale: { control: "select", options: ["en-US", "en-GB", "nl-NL", "de-DE", "fr-FR", "es-ES", "ja-JP"] },
    showOutsideDays: { control: "boolean" },
    isDateDisabled: { control: false },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaCalendar] },
    template: `<nexa-calendar [mode]="mode" [(value)]="value" [size]="size" [locale]="locale"
      [numberOfMonths]="numberOfMonths" [showOutsideDays]="showOutsideDays" [fixedWeeks]="fixedWeeks"
      [showWeekNumbers]="showWeekNumbers" [showToday]="showToday" [disabled]="disabled" [readOnly]="readOnly"
      [min]="min" [max]="max" [minDays]="minDays" [maxDays]="maxDays" [defaultMonth]="defaultMonth"
      [isDateDisabled]="isDateDisabled" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Single: Story = {};
export const Multiple: Story = {
  args: { mode: "multiple", value: [today, addDays(today, 2), addDays(today, 5)] },
};
export const Range: Story = { args: { mode: "range", value: { start: today, end: addDays(today, 9) } } };
export const TwoMonths: Story = {
  args: { mode: "range", numberOfMonths: 2, value: { start: today, end: addDays(today, 16) } },
};
/** At least 3 and at most 7 days. */
export const RangeWithLimits: Story = { args: { mode: "range", value: null, minDays: 3, maxDays: 7 } };
export const WeekNumbers: Story = { args: { showWeekNumbers: true, locale: "en-GB" } };
export const TodayButton: Story = { args: { showToday: true, value: null, defaultMonth: "2020-01-01" } };
/** No weekends, and only the coming 60 days. */
export const DisabledDays: Story = {
  args: {
    value: null,
    min: today,
    max: addDays(today, 60),
    isDateDisabled: (date) => [0, 6].includes(getWeekday(date)),
  },
};
export const Disabled: Story = { args: { disabled: true } };
export const ReadOnly: Story = { args: { readOnly: true } };

export const Sizes: Story = {
  render: () => ({
    props: { sizes: CALENDAR_SIZES, today },
    moduleMetadata: { imports: [NexaCalendar] },
    template: `<div style="display: flex; gap: 2rem; align-items: start">
      @for (size of sizes; track size) { <nexa-calendar [size]="size" [value]="today" /> }
    </div>`,
  }),
};

/** Prices under the days, such as for flights. */
export const CustomDays: Story = {
  render: () => ({
    props: { price: (text: string) => 40 + ((Number(text) * 7) % 50) },
    moduleMetadata: { imports: [NexaCalendar, NexaCalendarDay] },
    template: `<nexa-calendar size="lg" [showOutsideDays]="false">
      <ng-template nexaCalendarDay let-day>
        {{ day.text }}
        <small style="font-size: 0.625rem; opacity: 0.8">€{{ price(day.text) }}</small>
      </ng-template>
    </nexa-calendar>`,
  }),
};

/** Names of days and months come from `locale`, the other texts from `labels`. */
export const DutchTranslation: Story = {
  render: () => ({
    props: {
      value: today,
      labels: {
        calendar: "Kalender",
        previousMonth: "Vorige maand",
        nextMonth: "Volgende maand",
        previousYear: "Vorig jaar",
        nextYear: "Volgend jaar",
        chooseMonth: "kies een andere maand",
        chooseYear: "kies een ander jaar",
        today: "Vandaag",
      },
    },
    moduleMetadata: { imports: [NexaCalendar] },
    template: `<p>This example is in Dutch (nl-NL).</p>
      <nexa-calendar locale="nl-NL" showToday [(value)]="value" [labels]="labels" />`,
  }),
};

export const ArabicRightToLeft: Story = {
  render: () => ({
    props: { value: { start: today, end: addDays(today, 3) } },
    moduleMetadata: { imports: [NexaCalendar] },
    template: `<p>This example is in Arabic (ar-EG), which is read from right to left.</p>
      <div dir="rtl"><nexa-calendar locale="ar-EG" mode="range" [(value)]="value" /></div>`,
  }),
};

export const ReactiveForm: Story = {
  render: () => ({
    props: { control: new FormControl(today) },
    moduleMetadata: { imports: [NexaCalendar, ReactiveFormsModule] },
    template: `<nexa-calendar [formControl]="control" />
      <p>Value: {{ control.value }}</p>`,
  }),
};

export const Bordered: Story = {
  render: () => ({
    moduleMetadata: { imports: [NexaCalendar] },
    template: `<div style="display: flex; gap: 16px; align-items: flex-start">
      @for (bordered of [false, true]; track bordered) {
        <nexa-calendar [bordered]="bordered" />
      }
    </div>`,
  }),
};
