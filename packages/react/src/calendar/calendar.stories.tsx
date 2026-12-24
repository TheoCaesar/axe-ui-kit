import { CALENDAR_SIZES, addDays, getToday, getWeekday } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Calendar, type CalendarProps } from "./calendar";

// The value's type depends on `mode`, which Storybook's args can't express.
type Args = Omit<CalendarProps, "mode" | "value" | "defaultValue" | "onValueChange">;

const today = getToday();

const meta = {
  title: "Components/Calendar",
  args: {
    size: "md",
    locale: "en-US",
    numberOfMonths: 1,
    showOutsideDays: true,
    fixedWeeks: false,
    showWeekNumbers: false,
    showToday: false,
    disabled: false,
    readOnly: false,
  },
  argTypes: {
    size: { control: "inline-radio", options: CALENDAR_SIZES },
    locale: { control: "select", options: ["en-US", "en-GB", "nl-NL", "de-DE", "fr-FR", "es-ES", "ja-JP"] },
  },
  render: (args) => <Calendar {...args} defaultValue={today} />,
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

export const Single: Story = {};
export const Multiple: Story = {
  render: (args) => (
    <Calendar {...args} mode="multiple" defaultValue={[today, addDays(today, 2), addDays(today, 5)]} />
  ),
};
export const Range: Story = {
  render: (args) => (
    <Calendar {...args} mode="range" defaultValue={{ start: today, end: addDays(today, 9) }} />
  ),
};
export const TwoMonths: Story = {
  render: () => (
    <Calendar mode="range" numberOfMonths={2} defaultValue={{ start: today, end: addDays(today, 16) }} />
  ),
};
/** At least 3 and at most 7 days. */
export const RangeWithLimits: Story = {
  render: (args) => <Calendar {...args} mode="range" minDays={3} maxDays={7} />,
};
export const WeekNumbers: Story = { args: { showWeekNumbers: true, locale: "en-GB" } };
export const TodayButton: Story = {
  render: (args) => <Calendar {...args} showToday defaultMonth="2020-01-01" />,
};
/** No weekends, and only the coming 60 days. */
export const DisabledDays: Story = {
  render: (args) => (
    <Calendar
      {...args}
      min={today}
      max={addDays(today, 60)}
      isDateDisabled={(date) => [0, 6].includes(getWeekday(date))}
    />
  ),
};
export const Disabled: Story = { args: { disabled: true } };
export const ReadOnly: Story = { args: { readOnly: true } };

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "2rem", alignItems: "start" }}>
      {CALENDAR_SIZES.map((size) => (
        <Calendar key={size} size={size} defaultValue={today} />
      ))}
    </div>
  ),
};

/** Prices under the days, such as for flights. */
export const CustomDays: Story = {
  render: (args) => (
    <Calendar
      {...args}
      size="lg"
      showOutsideDays={false}
      renderDay={(day) => (
        <>
          {day.text}
          <small style={{ fontSize: "0.625rem", opacity: 0.8 }}>€{40 + ((Number(day.text) * 7) % 50)}</small>
        </>
      )}
    />
  ),
};

/** Names of days and months come from `locale`, the other texts from `labels`. */
export const DutchTranslation: Story = {
  render: function Render() {
    const [value, setValue] = useState<string | null>(today);
    return (
      <div>
        <p>This example is in Dutch (nl-NL).</p>
        <Calendar
          locale="nl-NL"
          showToday
          value={value}
          onValueChange={setValue}
          labels={{
            calendar: "Kalender",
            previousMonth: "Vorige maand",
            nextMonth: "Volgende maand",
            previousYear: "Vorig jaar",
            nextYear: "Volgend jaar",
            chooseMonth: "kies een andere maand",
            chooseYear: "kies een ander jaar",
            today: "Vandaag",
          }}
        />
      </div>
    );
  },
};

export const ArabicRightToLeft: Story = {
  render: () => (
    <div>
      <p>This example is in Arabic (ar-EG), which is read from right to left.</p>
      <div dir="rtl">
        <Calendar locale="ar-EG" mode="range" defaultValue={{ start: today, end: addDays(today, 3) }} />
      </div>
    </div>
  ),
};

/** Without and with `bordered`. You rarely need it: the colour is enough on most pages. */
export const Bordered: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
      {[false, true].map((bordered) => (
        <Calendar key={String(bordered)} bordered={bordered} defaultValue={getToday()} />
      ))}
    </div>
  ),
};
