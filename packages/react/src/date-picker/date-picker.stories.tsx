import { INPUT_SIZES, INPUT_VARIANTS, addDays, getToday, getWeekday, startOfMonth } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../button/button";
import { Dialog, DialogBody, DialogContent, DialogTitle, DialogTrigger } from "../dialog/dialog";
import { DatePicker, type DatePickerProps } from "./date-picker";

// The value's type depends on `mode`, which Storybook's args can't express.
type Args = Omit<DatePickerProps, "mode" | "value" | "defaultValue" | "onValueChange">;

const today = getToday();

const meta = {
  title: "Components/DatePicker",
  args: {
    label: "Date",
    helperText: "Type a date or pick one.",
    errorText: "Choose a date first.",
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
  },
  render: (args) => <DatePicker {...args} />,
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

export const Outline: Story = {};
export const Filled: Story = { args: { variant: "filled" } };
export const Underline: Story = { args: { variant: "underline" } };
export const Invalid: Story = { args: { invalid: true, required: true } };
export const Clearable: Story = { render: (args) => <DatePicker {...args} clearable defaultValue={today} /> };
export const Disabled: Story = { render: (args) => <DatePicker {...args} disabled defaultValue={today} /> };
export const ReadOnly: Story = { render: (args) => <DatePicker {...args} readOnly defaultValue={today} /> };
export const TodayButton: Story = { args: { showToday: true } };
/** Can only be picked: a click anywhere opens the calendar. */
export const PickOnly: Story = {
  args: { typeable: false, placeholder: "Pick a date", helperText: undefined },
};
/** A click opens the calendar, and you can still type. */
export const OpenOnClick: Story = { args: { openOnClick: true } };

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {INPUT_SIZES.map((size) => (
        <DatePicker key={size} label={size} size={size} calendarSize={size} />
      ))}
    </div>
  ),
};

/** The day, month and year in another form. Typing "3 jan 2027" works everywhere. */
export const Formats: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "1rem" }}>
      <DatePicker label="American (default)" defaultValue={today} />
      <DatePicker label="British" locale="en-GB" defaultValue={today} />
      <DatePicker label="With the month's name" format={{ dateStyle: "medium" }} defaultValue={today} />
      <DatePicker label="In full" format={{ dateStyle: "full" }} defaultValue={today} fullWidth />
    </div>
  ),
};

/** No weekends, and only the coming 60 days. */
export const DisabledDays: Story = {
  render: () => (
    <DatePicker
      label="Delivery"
      helperText="On working days, within 60 days."
      min={today}
      max={addDays(today, 60)}
      isDateDisabled={(date) => [0, 6].includes(getWeekday(date))}
    />
  ),
};

export const Range: Story = {
  render: function Render(args) {
    const [stay, setStay] = useState<{ start: string; end: string } | null>(null);
    return (
      <div>
        <DatePicker
          {...args}
          label="Stay"
          mode="range"
          numberOfMonths={2}
          clearable
          value={stay}
          onValueChange={setStay}
        />
        <p>Value: {stay ? `${stay.start} to ${stay.end}` : "none"}</p>
      </div>
    );
  },
};

export const RangeWithPresets: Story = {
  render: () => (
    <DatePicker
      label="Report"
      mode="range"
      max={today}
      defaultValue={{ start: addDays(today, -6), end: today }}
      presets={[
        { label: "Today", value: { start: today, end: today } },
        { label: "Last 7 days", value: { start: addDays(today, -6), end: today } },
        { label: "Last 30 days", value: { start: addDays(today, -29), end: today } },
        { label: "This month", value: { start: startOfMonth(today), end: today } },
      ]}
    />
  ),
};

export const Multiple: Story = {
  render: () => (
    <DatePicker
      label="Days off"
      placeholder="Pick your days"
      mode="multiple"
      maxSelected={5}
      clearable
      format={{ month: "short", day: "numeric" }}
      defaultValue={[today, addDays(today, 1), addDays(today, 6)]}
    />
  ),
};

/** Names of days and months come from `locale`, the other texts from the labels. */
export const DutchTranslation: Story = {
  render: () => (
    <div>
      <p>This example is in Dutch (nl-NL).</p>
      <DatePicker
        label="Geboortedatum"
        locale="nl-NL"
        placeholder="DD-MM-JJJJ"
        labels={{ open: "Kies een datum", clear: "Wissen", more: (count: number) => `en nog ${count}` }}
        calendarLabels={{
          calendar: "Kalender",
          previousMonth: "Vorige maand",
          nextMonth: "Volgende maand",
          chooseMonth: "kies een andere maand",
          chooseYear: "kies een ander jaar",
        }}
      />
    </div>
  ),
};

export const InDialog: Story = {
  render: (args) => (
    <Dialog>
      <DialogTrigger>Open dialog</DialogTrigger>
      <DialogContent>
        <DialogTitle>New task</DialogTitle>
        <DialogBody>
          <DatePicker {...args} label="Due" fullWidth />
        </DialogBody>
      </DialogContent>
    </Dialog>
  ),
};

export const InForm: Story = {
  render: function Render() {
    const [sent, setSent] = useState("");
    return (
      <form
        style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
        onSubmit={(event) => {
          event.preventDefault();
          setSent(new URLSearchParams(new FormData(event.currentTarget) as never).toString());
        }}
      >
        <DatePicker label="Birthday" name="birthday" defaultValue="1990-05-17" />
        <DatePicker
          label="Stay"
          mode="range"
          name="from"
          endName="to"
          defaultValue={{ start: today, end: addDays(today, 7) }}
        />
        <Button type="submit">Send</Button>
        <output>{sent}</output>
      </form>
    );
  },
};
