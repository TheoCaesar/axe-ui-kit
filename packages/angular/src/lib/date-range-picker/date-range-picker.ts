import { Component, input } from "@angular/core";
import {
  DATE_RANGE_DEFAULT_PRESETS,
  type CalendarMode,
  type DatePreset,
  type DateRangePresetName,
} from "@nexa-ui/core";
import { NexaCalendar } from "../calendar/calendar";
import { DATE_PICKER_TEMPLATE, NexaDatePicker } from "../date-picker/date-picker";
import { NEXA_POPOVER } from "../popover/popover";
import { optionalNumber } from "../utils/floating";

/**
 * Two fields for a period, with two months to pick it from and ready-made
 * periods next to them. The value is `{ start, end }`, or null.
 *
 *   <nexa-date-range-picker label="Period" [(value)]="period" />
 *   <nexa-date-range-picker label="Stay" [presets]="[]" minDays="2" />
 *
 * This is a DatePicker with `mode="range"` and other defaults.
 */
@Component({
  selector: "nexa-date-range-picker",
  imports: [NexaCalendar, ...NEXA_POPOVER],
  host: { "[class]": "className()" },
  template: DATE_PICKER_TEMPLATE,
})
export class NexaDateRangePicker extends NexaDatePicker {
  override readonly mode = input<CalendarMode>("range");
  /** Months next to each other. */
  override readonly numberOfMonths = input<number | undefined, number | string | undefined>(2, {
    transform: optionalNumber,
  });
  /** Ready-made periods, by name or your own. An empty list shows none. */
  override readonly presets =
    input<readonly (DatePreset | DateRangePresetName)[]>(DATE_RANGE_DEFAULT_PRESETS);
}
