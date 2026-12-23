import type { CalendarEventInput } from "@nexa-ui/core";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EventCalendar } from "./event-calendar";

afterEach(cleanup);

const now = "2026-12-23T14:20";
const events: readonly CalendarEventInput[] = [
  { value: "demo", title: "Demo", start: "2026-12-23T09:00", color: "success" },
  { value: "b", title: "B", start: "2026-12-23T10:00" },
  { value: "c", title: "C", start: "2026-12-23T11:00" },
  { value: "d", title: "D", start: "2026-12-23T12:00" },
  { value: "trip", title: "Trip", start: "2026-12-24", end: "2026-12-25" },
];
const day = (name: RegExp) => screen.getByRole("button", { name });

describe("<EventCalendar>", () => {
  it("shows a month and opens events", () => {
    const onEventPress = vi.fn();
    render(<EventCalendar events={events} now={now} onEventPress={onEventPress} />);
    expect(screen.getByRole("group", { name: "December 2026" })).toBeTruthy();
    expect(screen.getByRole("columnheader", { name: "Wednesday" }).textContent).toBe("Wed");
    expect(day(/^Wednesday, December 23, 4 events/).getAttribute("aria-current")).toBe("date");
    const demo = day(/^Demo, Wednesday, December 23, 9:00 AM – 10:00 AM/);
    expect(demo.className).toContain("__event--success");
    fireEvent.click(demo);
    expect(onEventPress).toHaveBeenCalledWith(events[0]);
  });

  it("moves with the arrow keys, also to the next month", () => {
    const onDateChange = vi.fn();
    render(<EventCalendar events={events} now={now} onDateChange={onDateChange} onEventPress={() => {}} />);
    const start = day(/^Wednesday, December 23/);
    expect(day(/^Demo/).tabIndex).toBe(0);
    start.focus();
    fireEvent.keyDown(start, { key: "ArrowRight" });
    expect(document.activeElement).toBe(day(/^Thursday, December 24, 1 event$/));
    expect(day(/^Demo/).tabIndex).toBe(-1);
    expect(day(/^Trip/).tabIndex).toBe(0);
    fireEvent.keyDown(document.activeElement!, { key: "PageDown" });
    expect(screen.getByRole("heading").textContent).toBe("January 2027");
    expect(document.activeElement?.getAttribute("data-event-day")).toBe("2027-01-24");
    expect(onDateChange).toHaveBeenLastCalledWith("2027-01-24");
  });

  it("opens the day behind 'more', with the focus in it", () => {
    render(<EventCalendar events={events} now={now} />);
    fireEvent.click(day(/^1 more/));
    expect(screen.getByRole("heading").textContent).toBe("Wednesday, December 23, 2026");
    expect(document.activeElement?.hasAttribute("data-event-body")).toBe(true);
    expect(within(screen.getByRole("list")).getByText("D")).toBeTruthy();
  });

  it("changes view and period", () => {
    const onViewChange = vi.fn();
    render(<EventCalendar events={events} now={now} onViewChange={onViewChange} />);
    fireEvent.click(screen.getByRole("radio", { name: "Week" }));
    expect(onViewChange).toHaveBeenCalledWith("week");
    fireEvent.click(day(/^Next week$/));
    expect(screen.getByRole("heading").textContent).toContain("Dec 27");
    fireEvent.click(day(/^Today$/));
    expect(screen.getByRole("heading").textContent).toContain("Dec 20");
    fireEvent.click(screen.getByRole("radio", { name: "List" }));
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "Wednesday, December 23",
      "Thursday, December 24",
      "Friday, December 25",
    ]);
  });

  it("tells where to add an event: an empty place, or the chosen day", () => {
    const onAddEvent = vi.fn();
    const onEventPress = vi.fn();
    const props = { events, now, onAddEvent, onEventPress };
    const { rerender } = render(<EventCalendar {...props} view="month" />);
    fireEvent.click(day(/^Tuesday, December 22/).closest("td")!);
    expect(onAddEvent).toHaveBeenLastCalledWith({ start: "2026-12-22", date: "2026-12-22" });
    fireEvent.click(day(/^Demo/));
    expect(onAddEvent).toHaveBeenCalledTimes(1);

    rerender(<EventCalendar {...props} view="day" />);
    const column = screen.getByRole("list", { name: "Wednesday, December 23" });
    column.getBoundingClientRect = () => ({ top: 0, height: 2400 }) as DOMRect;
    fireEvent.click(column, { clientY: 1360 });
    expect(onAddEvent).toHaveBeenLastCalledWith({
      start: "2026-12-23T13:30",
      date: "2026-12-23",
      time: "13:30",
    });
    fireEvent.click(day(/^Add event$/));
    expect(onAddEvent).toHaveBeenLastCalledWith({ start: "2026-12-23", date: "2026-12-23" });
  });

  it("moves an event with the keyboard, and the focus goes along", () => {
    const onEventMove = vi.fn();
    const onEventPress = vi.fn();
    render(
      <EventCalendar
        events={[
          { value: "a", title: "A", start: "2026-12-31T09:00" },
          { ...events[4]!, locked: true },
        ]}
        now={now}
        onEventMove={onEventMove}
        onEventPress={onEventPress}
      />,
    );
    const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });
    expect(day(/^Trip/).hasAttribute("data-movable")).toBe(false);
    day(/^A, /).focus();
    press(" ");
    expect(screen.getByRole("status").textContent).toContain("Picked up A, Thursday, December 31");
    press("ArrowRight");
    expect(screen.getByRole("heading").textContent).toBe("January 2027");
    expect(document.activeElement).toBe(day(/^A, Friday, January 1/));
    press("Escape");
    expect(document.activeElement).toBe(day(/^A, Thursday, December 31/));
    expect(onEventMove).not.toHaveBeenCalled();
    press(" ");
    press("ArrowUp");
    press(" ");
    expect(onEventMove).toHaveBeenCalledWith({
      event: { value: "a", title: "A", start: "2026-12-24T09:00" },
      previous: { value: "a", title: "A", start: "2026-12-31T09:00" },
    });
    expect(onEventPress).not.toHaveBeenCalled();
  });

  it("moves an event with the mouse, without opening it", () => {
    const onEventMove = vi.fn();
    const { container } = render(<EventCalendar events={events} now={now} onEventMove={onEventMove} />);
    // Every day is 10 px wide, next to each other.
    container.querySelectorAll<HTMLElement>("[data-drop-day]").forEach((cell, i) => {
      cell.getBoundingClientRect = () =>
        ({ left: i * 10, right: i * 10 + 10, top: 0, bottom: 10, height: 10, width: 10 }) as DOMRect;
    });
    const trip = day(/^Trip/);
    fireEvent.pointerDown(trip, { button: 0, pointerId: 1, clientX: 255, clientY: 5 });
    fireEvent.pointerMove(document, { pointerId: 1, clientX: 235, clientY: 5 });
    fireEvent.pointerUp(document, { pointerId: 1 });
    expect(onEventMove).toHaveBeenCalledWith({
      event: { value: "trip", title: "Trip", start: "2026-12-22", end: "2026-12-23" },
      previous: events[4],
    });
  });

  it("shows every event when there is no day to open", () => {
    render(<EventCalendar events={events} now={now} views={["month"]} />);
    expect(screen.queryByText("1 more")).toBeNull();
    expect(screen.getByText("D")).toBeTruthy();
    expect(screen.queryByRole("radiogroup")).toBeNull();
  });
});
