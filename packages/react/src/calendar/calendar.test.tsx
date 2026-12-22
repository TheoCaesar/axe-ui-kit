import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Calendar } from "./calendar";

afterEach(cleanup);

const today = "2026-12-22";
/** Finds a day by the start of its label: "December 24". */
const day = (name: string) => screen.getByRole("button", { name: new RegExp(`, ${name},`) });
const press = (key: string, init = {}) => fireEvent.keyDown(document.activeElement!, { key, ...init });
const focused = () => document.activeElement!.getAttribute("aria-label");

describe("<Calendar>", () => {
  it("chooses a day", () => {
    const onValueChange = vi.fn();
    render(<Calendar today={today} onValueChange={onValueChange} />);
    expect(screen.getByRole("group", { name: "Calendar" })).toBeTruthy();
    expect(screen.getByRole("grid", { name: /December 2026/ })).toBeTruthy();
    expect(day("December 22").getAttribute("aria-current")).toBe("date");
    fireEvent.click(day("December 24"));
    fireEvent.click(day("December 24"));
    expect(onValueChange.mock.calls).toEqual([["2026-12-24"]]);
    expect(day("December 24").closest("td")!.getAttribute("aria-selected")).toBe("true");
  });

  it("moves with the keyboard, over disabled days and to other months", () => {
    const onValueChange = vi.fn();
    const onMonthChange = vi.fn();
    render(
      <Calendar
        today={today}
        isDateDisabled={(date) => date === "2026-12-23"}
        onValueChange={onValueChange}
        onMonthChange={onMonthChange}
      />,
    );
    act(() => day("December 22").focus());
    press("ArrowRight");
    expect(focused()).toBe("Wednesday, December 23, 2026");
    fireEvent.click(document.activeElement!);
    expect(onValueChange).not.toHaveBeenCalled();
    press("PageDown");
    expect(focused()).toBe("Saturday, January 23, 2027");
    expect(onMonthChange).toHaveBeenCalledWith("2027-01-01");
    expect(screen.getAllByRole("button").filter((b) => b.closest("td") && b.tabIndex === 0)).toHaveLength(1);
  });

  it("goes through months and years", () => {
    render(<Calendar today={today} />);
    fireEvent.click(screen.getByRole("button", { name: "December 2026, choose another month" }));
    expect(focused()).toBe("December 2026");
    fireEvent.click(screen.getByRole("button", { name: "2026, choose another year" }));
    expect(focused()).toBe("2026");
    press("ArrowLeft");
    fireEvent.click(document.activeElement!);
    fireEvent.click(screen.getByRole("button", { name: "March 2025" }));
    expect(screen.getByRole("grid", { name: /March 2025/ })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByRole("grid", { name: /April 2025/ })).toBeTruthy();
  });

  it("chooses a period over two months", () => {
    const onValueChange = vi.fn();
    render(<Calendar mode="range" numberOfMonths={2} today={today} onValueChange={onValueChange} />);
    expect(screen.getAllByRole("grid")).toHaveLength(2);
    fireEvent.click(day("December 30"));
    fireEvent.pointerEnter(day("January 2"));
    expect(day("January 1").closest("td")!.hasAttribute("data-preview")).toBe(true);
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.click(day("January 2"));
    expect(onValueChange).toHaveBeenCalledWith({ start: "2026-12-30", end: "2027-01-02" });
    expect(document.querySelectorAll("[data-in-range]")).toHaveLength(4);
  });

  it("chooses several days, translated, with your own drawing", () => {
    const onValueChange = vi.fn();
    render(
      <Calendar
        mode="multiple"
        locale="nl-NL"
        labels={{ calendar: "Kalender", weekNumber: (week) => `Week nummer ${week}` }}
        showWeekNumbers
        today={today}
        defaultValue={["2026-12-24"]}
        onValueChange={onValueChange}
        renderDay={(d) => <b>{d.text}!</b>}
      />,
    );
    expect(screen.getByRole("group", { name: "Kalender" })).toBeTruthy();
    expect(screen.getAllByRole("columnheader")[1]!.getAttribute("aria-label")).toBe("maandag");
    expect(screen.getByRole("rowheader", { name: "Week nummer 52" })).toBeTruthy();
    const button = screen.getByRole("button", { name: "dinsdag 22 december 2026" });
    expect(button.textContent).toBe("22!");
    fireEvent.click(button);
    expect(onValueChange).toHaveBeenCalledWith(["2026-12-22", "2026-12-24"]);
    // Taking one away keeps the focus there.
    fireEvent.click(button);
    expect(button.tabIndex).toBe(0);
  });

  it("follows a new value from outside", () => {
    const { rerender } = render(<Calendar today={today} value={null} />);
    rerender(<Calendar today={today} value="2024-02-29" />);
    expect(screen.getByRole("grid", { name: /February 2024/ })).toBeTruthy();
    expect(day("February 29").tabIndex).toBe(0);
  });
});
