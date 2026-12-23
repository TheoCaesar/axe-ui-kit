import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { NexaCalendar, NexaCalendarDay } from "./calendar";

@Component({
  imports: [NexaCalendar],
  template: `
    <nexa-calendar
      today="2026-12-22"
      [isDateDisabled]="isDisabled"
      [(value)]="value"
      (monthChange)="months.push($event)"
      (completed)="completed = completed + 1"
    />
  `,
})
class SingleHost {
  readonly value = signal<string | null>(null);
  readonly months: string[] = [];
  completed = 0;
  readonly isDisabled = (date: string) => date === "2026-12-23";
}

@Component({
  imports: [NexaCalendar, ReactiveFormsModule],
  template: `<nexa-calendar mode="range" numberOfMonths="2" today="2026-12-22" [formControl]="control" />`,
})
class RangeHost {
  readonly control = new FormControl<{ start: string; end: string } | null>(null);
}

@Component({
  imports: [NexaCalendar, NexaCalendarDay],
  template: `
    <nexa-calendar
      mode="multiple"
      locale="nl-NL"
      showWeekNumbers
      today="2026-12-22"
      [labels]="{ calendar: 'Kalender' }"
      [(value)]="value"
    >
      <ng-template nexaCalendarDay let-day
        ><b>{{ day.text }}!</b></ng-template
      >
    </nexa-calendar>
  `,
})
class MultipleHost {
  readonly value = signal(["2026-12-24"]);
}

async function setup<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const element = fixture.nativeElement as HTMLElement;
  const button = (label: string) =>
    [...element.querySelectorAll<HTMLButtonElement>("button")].find((b) =>
      b.getAttribute("aria-label")?.includes(label),
    )!;
  const fire = async (target: Element, event: Event) => {
    target.dispatchEvent(event);
    await fixture.whenStable();
  };
  const click = (label: string) => fire(button(label), new MouseEvent("click", { bubbles: true }));
  const press = (key: string) =>
    fire(document.activeElement!, new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
  const focused = () => document.activeElement!.getAttribute("aria-label");
  return { fixture, host: fixture.componentInstance, element, button, fire, click, press, focused };
}

describe("NexaCalendar", () => {
  afterEach(() => TestBed.resetTestingModule());

  it("chooses a day, with mouse and keyboard", async () => {
    const { host, element, button, click, press, focused } = await setup(SingleHost);
    expect(element.querySelector("nexa-calendar")!.getAttribute("aria-label")).toBe("Calendar");
    expect(button("December 22,").getAttribute("aria-current")).toBe("date");
    await click("December 24,");
    await click("December 24,");
    expect(host.value()).toBe("2026-12-24");
    expect(host.completed).toBe(2);
    expect(button("December 24,").closest("td")!.getAttribute("aria-selected")).toBe("true");
    await press("ArrowLeft");
    expect(focused()).toBe("Wednesday, December 23, 2026");
    await click("December 23,");
    expect(host.value()).toBe("2026-12-24");
    await press("PageDown");
    expect(focused()).toBe("Saturday, January 23, 2027");
    expect(host.months).toEqual(["2027-01-01"]);
    expect(element.querySelectorAll("td button[tabindex='0']").length).toBe(1);
  });

  it("goes through months and years, and follows a value from outside", async () => {
    const { fixture, host, element, click, press, focused } = await setup(SingleHost);
    await click("choose another month");
    expect(focused()).toBe("December 2026");
    await click("choose another year");
    expect(focused()).toBe("2026");
    await press("ArrowLeft");
    await click("2025");
    await click("March 2025");
    await click("Next month");
    expect(element.querySelector(".nexa-calendar__title")!.textContent!.trim()).toBe("April 2025");
    host.value.set("2024-02-29");
    await fixture.whenStable();
    expect(element.querySelector(".nexa-calendar__title")!.textContent!.trim()).toBe("February 2024");
  });

  it("chooses a period, in a form", async () => {
    const { fixture, host, element, button, click, fire } = await setup(RangeHost);
    expect(element.querySelectorAll("[role=grid]").length).toBe(2);
    await click("December 30,");
    expect(host.control.value).toBeNull();
    await fire(button("January 2,"), new MouseEvent("pointerenter"));
    expect(button("January 1,").closest("td")!.hasAttribute("data-preview")).toBe(true);
    await click("January 2,");
    expect(host.control.value).toEqual({ start: "2026-12-30", end: "2027-01-02" });
    expect(element.querySelectorAll("[data-in-range]").length).toBe(4);
    host.control.disable();
    await fixture.whenStable();
    await click("December 24,");
    expect(host.control.value).toEqual({ start: "2026-12-30", end: "2027-01-02" });
    host.control.reset();
    await fixture.whenStable();
    expect(element.querySelectorAll("[data-selected]").length).toBe(0);
  });

  it("chooses several days, translated, with your own drawing", async () => {
    const { host, element, button, click } = await setup(MultipleHost);
    expect(element.querySelector("nexa-calendar")!.getAttribute("aria-label")).toBe("Kalender");
    expect(element.querySelectorAll("th[scope=col]")[1]!.getAttribute("aria-label")).toBe("maandag");
    expect(button("dinsdag 22 december 2026").textContent!.trim()).toBe("22!");
    await click("dinsdag 22 december 2026");
    expect(host.value()).toEqual(["2026-12-22", "2026-12-24"]);
    await click("dinsdag 22 december 2026");
    expect(host.value()).toEqual(["2026-12-24"]);
    expect(button("dinsdag 22 december 2026").tabIndex).toBe(0);
  });
});
