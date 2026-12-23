import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TimePicker } from "./time-picker";

afterEach(cleanup);
const field = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Start" });
const toggle = () => screen.getByRole("button", { name: "Choose time" });
const popup = () => screen.queryByRole("dialog", { name: "Choose time" });
const list = (name: string) => screen.getByRole("listbox", { name });
const type = (value: string) => {
  act(() => field().focus());
  fireEvent.change(field(), { target: { value } });
};

describe("<TimePicker>", () => {
  it("picks hours, minutes and AM or PM", () => {
    const onValueChange = vi.fn();
    render(<TimePicker label="Start" defaultValue="09:30" step={15} onValueChange={onValueChange} />);
    expect(field().value).toBe("9:30 AM");
    fireEvent.click(toggle());
    expect(document.activeElement).toBe(list("Hours"));
    fireEvent.click(screen.getByRole("option", { name: "10" }));
    fireEvent.click(screen.getByRole("option", { name: "45" }));
    fireEvent.click(screen.getByRole("option", { name: "PM" }));
    expect(onValueChange.mock.calls).toEqual([["10:30"], ["10:45"], ["22:45"]]);
    expect(popup()).not.toBeNull();
  });

  it("works with the keyboard", () => {
    render(<TimePicker label="Start" defaultValue="09:30" hourCycle={24} />);
    act(() => field().focus());
    fireEvent.keyDown(field(), { key: "ArrowDown" });
    fireEvent.keyDown(list("Hours"), { key: "ArrowDown" });
    fireEvent.keyDown(list("Hours"), { key: "ArrowRight" });
    expect(document.activeElement).toBe(list("Minutes"));
    fireEvent.keyDown(list("Minutes"), { key: "End" });
    expect(field().value).toBe("10:59");
    const chosen = list("Minutes").getAttribute("aria-activedescendant")!;
    expect(document.getElementById(chosen)!.textContent).toBe("59");
    fireEvent.keyDown(list("Minutes"), { key: "Enter" });
    expect(popup()).toBeNull();
    expect(document.activeElement).toBe(field());
  });

  it("closes after a choice from one list", () => {
    render(<TimePicker label="Start" view="list" min="09:00" max="10:00" />);
    fireEvent.click(toggle());
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "9:00 AM",
      "9:30 AM",
      "10:00 AM",
    ]);
    fireEvent.click(screen.getByRole("option", { name: "9:30 AM" }));
    expect(field().value).toBe("9:30 AM");
    expect(popup()).toBeNull();
  });

  it("reads typed times, and puts back what isn't allowed", () => {
    const onValueChange = vi.fn();
    render(<TimePicker label="Start" name="start" min="08:00" clearable onValueChange={onValueChange} />);
    type("930");
    fireEvent.keyDown(field(), { key: "Enter" });
    expect(onValueChange).toHaveBeenLastCalledWith("09:30");
    expect(document.querySelector<HTMLInputElement>("input[name=start]")!.value).toBe("09:30");
    for (const wrong of ["7:00", "soon"]) {
      type(wrong);
      act(() => field().blur());
      expect(field().value).toBe("9:30 AM");
    }
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(document.activeElement).toBe(field());
  });

  it("stays closed when it can't be changed", () => {
    render(<TimePicker label="Start" readOnly defaultValue="09:30" />);
    fireEvent.keyDown(field(), { key: "ArrowDown" });
    expect(popup()).toBeNull();
    expect((toggle() as HTMLButtonElement).disabled).toBe(true);
  });
});
