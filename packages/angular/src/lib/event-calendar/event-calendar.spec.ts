import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import type {
  CalendarEventInput,
  EventCalendarMove,
  EventCalendarSlot,
  EventCalendarView,
} from "@nexa-ui/core";
import { NEXA_EVENT_CALENDAR } from "./event-calendar";

@Component({
  imports: [NEXA_EVENT_CALENDAR],
  template: `
    <nexa-event-calendar
      [events]="events"
      now="2026-12-23T14:20"
      [(view)]="view"
      [(date)]="date"
      pressable
      addable
      [movable]="movable()"
      (eventMove)="move($event)"
      (eventPress)="log.push($event.value)"
      (eventAdd)="slots.push($event)"
    />
  `,
})
class Host {
  readonly view = signal<EventCalendarView>("month");
  readonly date = signal<string | undefined>(undefined);
  readonly log: string[] = [];
  readonly movable = signal(false);
  move({ event }: EventCalendarMove) {
    this.log.push("move " + event.start);
  }
  readonly slots: EventCalendarSlot[] = [];
  readonly events: readonly CalendarEventInput[] = [
    { value: "demo", title: "Demo", start: "2026-12-23T09:00", color: "success" },
    { value: "b", title: "B", start: "2026-12-23T10:00" },
    { value: "c", title: "C", start: "2026-12-23T11:00" },
    { value: "d", title: "D", start: "2026-12-23T12:00" },
    { value: "trip", title: "Trip", start: "2026-12-24", end: "2026-12-25" },
  ];
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  const button = (start: string) =>
    [...root.querySelectorAll<HTMLElement>("button")].find((one) =>
      (one.getAttribute("aria-label") ?? one.textContent!).trim().startsWith(start),
    )!;
  const title = () => root.querySelector("h2")!.textContent;
  return { fixture, root, button, title, host: fixture.componentInstance };
}

describe("NexaEventCalendar", () => {
  it("shows a month and opens events", async () => {
    const { button, title, host } = await setup();
    expect(title()).toBe("December 2026");
    expect(button("Wednesday, December 23, 4 events").getAttribute("aria-current")).toBe("date");
    expect(button("Demo").className).toContain("__event--success");
    button("Demo").click();
    expect(host.log).toEqual(["demo"]);
    expect(host.slots).toEqual([]);
  });

  it("moves with the arrow keys", async () => {
    const { fixture, button, title, host } = await setup();
    const press = async (key: string) => {
      document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
      await fixture.whenStable();
    };
    button("Wednesday, December 23").focus();
    await press("ArrowRight");
    expect(host.date()).toBe("2026-12-24");
    expect(document.activeElement).toBe(button("Thursday, December 24, 1 event"));
    expect(button("Demo").tabIndex).toBe(-1);
    expect(button("Trip").tabIndex).toBe(0);
    await press("PageDown");
    expect(title()).toBe("January 2027");
    expect(document.activeElement?.getAttribute("data-event-day")).toBe("2027-01-24");
  });

  it("opens the day behind 'more'", async () => {
    const { fixture, root, button, title, host } = await setup();
    button("1 more").click();
    await fixture.whenStable();
    expect(host.view()).toBe("day");
    expect(title()).toBe("Wednesday, December 23, 2026");
    expect(document.activeElement?.hasAttribute("data-event-body")).toBe(true);
    const column = root.querySelector<HTMLElement>("[data-slots]")!;
    column.getBoundingClientRect = () => ({ top: 0, height: 2400 }) as DOMRect;
    column.dispatchEvent(new MouseEvent("click", { bubbles: true, clientY: 1360 }));
    button("Add event").click();
    expect(host.slots).toEqual([
      { start: "2026-12-23T13:30", date: "2026-12-23", time: "13:30" },
      { start: "2026-12-23", date: "2026-12-23" },
    ]);
  });

  it("moves an event with the keyboard, and the focus goes along", async () => {
    const { fixture, button, title, host } = await setup();
    host.movable.set(true);
    await fixture.whenStable();
    const press = async (key: string) => {
      document.activeElement!.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
      );
      await fixture.whenStable();
    };
    button("Trip").focus();
    await press(" ");
    await press("ArrowDown");
    expect(document.activeElement).toBe(button("Trip, Dec 31 – Jan 1"));
    await press("ArrowRight");
    expect(title()).toBe("January 2027");
    await press("Escape");
    expect(document.activeElement).toBe(button("Trip, Dec 24 – Dec 25"));
    await press(" ");
    await press("ArrowLeft");
    await press(" ");
    expect(host.log).toEqual(["move 2026-12-23"]);
  });

  it("changes view and period", async () => {
    const { fixture, root, button, title, host } = await setup();
    button("Week").click();
    await fixture.whenStable();
    button("Next week").click();
    await fixture.whenStable();
    expect(title()).toContain("Dec 27");
    button("Today").click();
    button("List").click();
    await fixture.whenStable();
    expect(host.view()).toBe("agenda");
    expect(root.querySelectorAll("h3").length).toBe(3);
  });
});
