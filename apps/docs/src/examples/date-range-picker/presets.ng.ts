import { Component } from "@angular/core";
import { NexaDateRangePicker } from "@nexa-ui/angular";

@Component({
  selector: "demo-date-range-picker-presets",
  imports: [NexaDateRangePicker],
  template: `
    <nexa-date-range-picker
      label="Report"
      [presets]="presets"
      [presetLabels]="{ thisMonth: 'Month so far' }"
      clearable
    />
  `,
})
export default class DateRangePickerPresetsDemo {
  readonly presets = [
    "thisMonth" as const,
    "lastMonth" as const,
    { label: "Summer 2026", value: { start: "2026-06-01", end: "2026-08-31" } },
  ];
}
