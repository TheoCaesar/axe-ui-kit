import {
  DATE_RANGE_DEFAULT_PRESETS,
  type DatePreset,
  type DateRange,
  type DateRangePresetName,
} from "@nexa-ui/core";
import { DatePicker, type DatePickerProps } from "../date-picker/date-picker";

// Omit on a union drops what the members don't share, so take the common part first.
type SharedProps = Omit<
  DatePickerProps,
  "mode" | "value" | "defaultValue" | "onValueChange" | "maxShown" | "maxSelected" | "presets"
>;

export interface DateRangePickerProps extends SharedProps {
  /** Controlled value: `{ start: "2026-12-22", end: "2026-12-28" }`, or null. */
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  /** Called when both ends are chosen, and with null when it is cleared. */
  onValueChange?: (value: DateRange | null) => void;
  /** Ready-made periods, by name or your own. An empty list shows none. */
  presets?: readonly (DatePreset | DateRangePresetName)[];
}

/**
 * Two fields for a period, with two months to pick it from and ready-made
 * periods next to them.
 *
 *   <DateRangePicker label="Period" value={period} onValueChange={setPeriod} />
 *   <DateRangePicker label="Stay" presets={[]} minDays={2} />
 *
 * This is a DatePicker with `mode="range"` and other defaults.
 */
export function DateRangePicker({
  presets = DATE_RANGE_DEFAULT_PRESETS,
  numberOfMonths = 2,
  ...props
}: DateRangePickerProps) {
  return <DatePicker {...props} mode="range" presets={presets} numberOfMonths={numberOfMonths} />;
}
