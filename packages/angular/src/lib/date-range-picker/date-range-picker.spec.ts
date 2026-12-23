import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import type { DateRange } from "@nexa-ui/core";
import { NexaDateRangePicker } from "./date-range-picker";

@Component({
  imports: [NexaDateRangePicker],
  template: `
    <nexa-date-range-picker
      label="Period"
      name="from"
      today="2026-12-23"
      [presets]="presets()"
      [(value)]="value"
    />
  `,
})
class Host {
  readonly value = signal<DateRange | null>(null);
  readonly presets = signal<("last7Days" | "today")[]>(["last7Days"]);
}

describe("NexaDateRangePicker", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("has two fields, two months and ready-made periods", async () => {
    const fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const { value, presets } = fixture.componentInstance;
    const toggle = document.querySelector<HTMLElement>(".nexa-date-picker__toggle")!;
    expect(document.querySelectorAll("nexa-date-range-picker input[type=text]")).toHaveLength(2);
    toggle.click();
    await fixture.whenStable();
    expect(document.querySelectorAll("[role=grid]")).toHaveLength(2);
    const preset = document.querySelector<HTMLElement>(".nexa-date-picker__preset")!;
    expect(preset.textContent!.trim()).toBe("Last 7 days");
    preset.click();
    await fixture.whenStable();
    expect(value()).toEqual({ start: "2026-12-17", end: "2026-12-23" });
    expect(document.querySelector<HTMLInputElement>("input[name=fromEnd]")!.value).toBe("2026-12-23");
    presets.set([]);
    toggle.click();
    await fixture.whenStable();
    expect(document.querySelector(".nexa-date-picker__presets")).toBeNull();
  });
});
