import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DateRangePicker } from "./date-range-picker";

afterEach(cleanup);
const open = () => fireEvent.click(screen.getByRole("button", { name: "Choose date" }));

describe("<DateRangePicker>", () => {
  it("has two fields, two months and ready-made periods", () => {
    const onValueChange = vi.fn();
    render(<DateRangePicker label="Period" today="2026-12-23" name="from" onValueChange={onValueChange} />);
    expect(screen.getAllByRole("textbox")).toHaveLength(2);
    open();
    expect(screen.getAllByRole("grid")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Last 7 days" }));
    expect(onValueChange).toHaveBeenCalledWith({ start: "2026-12-17", end: "2026-12-23" });
    expect(document.querySelector<HTMLInputElement>("input[name=fromEnd]")!.value).toBe("2026-12-23");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("takes other presets, or none", () => {
    const { rerender } = render(
      <DateRangePicker
        label="Period"
        today="2026-12-23"
        max="2026-12-24"
        presets={["today", "next7Days"]}
        presetLabels={{ today: "Vandaag" }}
        defaultOpen
      />,
    );
    expect(screen.getByRole("button", { name: "Vandaag" })).toBeTruthy();
    // Goes past the last day that can be chosen.
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Next 7 days" }).disabled).toBe(true);
    rerender(<DateRangePicker label="Period" presets={[]} />);
    expect(screen.queryByRole("group", { name: /ready|preset|quick/i })).toBeNull();
    expect(document.querySelector(".nexa-date-picker__presets")).toBeNull();
  });
});
