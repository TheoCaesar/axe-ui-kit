import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Dialog, DialogContent, DialogTitle } from "../dialog/dialog";
import { DatePicker } from "./date-picker";

afterEach(cleanup);

const today = "2026-12-22";
const field = (name = "Date") => screen.getByRole<HTMLInputElement>("textbox", { name });
const toggle = () => screen.getByRole("button", { name: "Choose date" });
const popup = () => screen.queryByRole("dialog", { name: "Choose date" });
const day = (name: string) => screen.getByRole("button", { name: new RegExp(`, ${name},`) });
const type = (input: HTMLInputElement, value: string) => {
  act(() => input.focus());
  fireEvent.change(input, { target: { value } });
};

describe("<DatePicker>", () => {
  it("picks a date and gives focus back", () => {
    const onValueChange = vi.fn();
    render(<DatePicker label="Date" today={today} defaultValue="2026-12-10" onValueChange={onValueChange} />);
    expect(field().value).toBe("12/10/2026");
    fireEvent.click(toggle());
    expect(toggle().getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(day("December 10"));
    fireEvent.click(day("December 24"));
    expect(onValueChange.mock.calls).toEqual([["2026-12-24"]]);
    expect(field().value).toBe("12/24/2026");
    expect(popup()).toBeNull();
    expect(document.activeElement).toBe(toggle());
  });

  it("reads typed dates on Enter and on leaving, and puts back nonsense", () => {
    const onValueChange = vi.fn();
    render(<DatePicker label="Date" today={today} max="2026-12-31" onValueChange={onValueChange} />);
    expect(field().placeholder).toBe("MM/DD/YYYY");
    type(field(), "24 dec");
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.keyDown(field(), { key: "Enter" });
    expect(onValueChange).toHaveBeenLastCalledWith("2026-12-24");
    for (const wrong of ["1/1/2027", "soon"]) {
      type(field(), wrong);
      act(() => field().blur());
      expect(field().value).toBe("12/24/2026");
    }
    expect(onValueChange).toHaveBeenCalledTimes(1);
    type(field(), "");
    act(() => field().blur());
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it("opens with ArrowDown and closes with Escape, back to the field", () => {
    render(<DatePicker label="Date" today={today} />);
    act(() => field().focus());
    fireEvent.keyDown(field(), { key: "ArrowDown" });
    expect(document.activeElement).toBe(day("December 22"));
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(popup()).toBeNull();
    expect(document.activeElement).toBe(field());
  });

  it("takes a period, typed or picked, and sends it with a form", () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <DatePicker
        label="Stay"
        mode="range"
        name="from"
        endName="to"
        today={today}
        clearable
        onValueChange={onValueChange}
      />,
    );
    const start = field("Stay Start date");
    const end = field("Stay End date");
    type(start, "12/24");
    act(() => end.focus());
    expect(start.value).toBe("12/24/2026");
    expect(onValueChange).not.toHaveBeenCalled();
    type(end, "12/28");
    act(() => end.blur());
    expect(onValueChange).toHaveBeenLastCalledWith({ start: "2026-12-24", end: "2026-12-28" });
    const sent = [...container.querySelectorAll<HTMLInputElement>("input[type=hidden]")];
    expect(sent.map((i) => `${i.name}=${i.value}`)).toEqual(["from=2026-12-24", "to=2026-12-28"]);
    fireEvent.click(toggle());
    fireEvent.click(day("December 1"));
    expect(popup()).toBeTruthy();
    fireEvent.click(day("December 3"));
    expect(popup()).toBeNull();
    expect([start.value, end.value]).toEqual(["12/01/2026", "12/03/2026"]);
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(document.activeElement).toBe(start);
  });

  it("forgets half a period when leaving the field", () => {
    render(<DatePicker label="Stay" mode="range" today={today} />);
    type(field("Stay Start date"), "12/24");
    act(() => field("Stay Start date").blur());
    expect(field("Stay Start date").value).toBe("");
  });

  it("offers presets", () => {
    const onValueChange = vi.fn();
    render(
      <DatePicker
        label="Date"
        today={today}
        max={today}
        onValueChange={onValueChange}
        presets={[
          { label: "Yesterday", value: () => "2026-12-21" },
          { label: "Tomorrow", value: "2026-12-23" },
        ]}
      />,
    );
    fireEvent.click(toggle());
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Tomorrow" }).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Yesterday" }));
    expect(onValueChange).toHaveBeenCalledWith("2026-12-21");
    expect(popup()).toBeNull();
  });

  it("opens on a click, leaving focus where one can type", () => {
    const { rerender } = render(<DatePicker label="Date" today={today} openOnClick />);
    act(() => field().focus());
    fireEvent.pointerDown(field());
    fireEvent.click(field());
    expect(document.activeElement).toBe(field());
    fireEvent.pointerDown(field()); // doesn't count as outside
    expect(popup()).toBeTruthy();
    act(() => field().blur());
    expect(popup()).toBeNull();
    rerender(<DatePicker label="Date" today={today} mode="multiple" value={["2026-12-24", "2026-12-25"]} />);
    expect(field().readOnly).toBe(true);
    expect(field().value).toBe("12/24/2026, 12/25/2026");
    rerender(
      <DatePicker
        label="Date"
        today={today}
        mode="multiple"
        maxShown={1}
        labels={{ more: (count) => `en nog ${count}` }}
        value={["2026-12-24", "2026-12-25"]}
      />,
    );
    expect(field().value).toBe("12/24/2026 en nog 1");
    fireEvent.click(field());
    expect(document.activeElement).toBe(day("December 24"));
  });

  it("shows errors and stays closed while disabled or read-only", () => {
    const { rerender } = render(<DatePicker label="Date" invalid errorText="Pick a date" readOnly />);
    expect(document.getElementById(field().getAttribute("aria-describedby")!)!.textContent).toBe(
      "Pick a date",
    );
    fireEvent.keyDown(field(), { key: "ArrowDown" });
    rerender(<DatePicker label="Date" disabled />);
    fireEvent.click(toggle());
    expect(popup()).toBeNull();
  });

  it("closes only itself inside a dialog", () => {
    const onOpenChange = vi.fn();
    render(
      <Dialog open onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogTitle>Order</DialogTitle>
          <DatePicker label="Date" today={today} />
        </DialogContent>
      </Dialog>,
    );
    fireEvent.click(toggle());
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(popup()).toBeNull();
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
