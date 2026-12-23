import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NumberInput } from "./number-input";

afterEach(cleanup);
const field = () => screen.getByRole<HTMLInputElement>("spinbutton");
const type = (value: string) => {
  act(() => field().focus());
  fireEvent.change(field(), { target: { value } });
};

describe("<NumberInput>", () => {
  it("steps with keys and buttons, up to the limits", () => {
    const onValueChange = vi.fn();
    render(<NumberInput label="Guests" min={1} max={4} defaultValue={2} onValueChange={onValueChange} />);
    fireEvent.keyDown(field(), { key: "ArrowUp" });
    expect(field().value).toBe("3");
    fireEvent.click(screen.getByRole("button", { name: "Increase" }));
    expect(onValueChange.mock.calls).toEqual([[3], [4]]);
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Increase" }).disabled).toBe(true);
    fireEvent.keyDown(field(), { key: "Home" });
    expect(field().getAttribute("aria-valuenow")).toBe("1");
  });

  it("reads typed text on Enter and on leaving", () => {
    const onValueChange = vi.fn();
    render(
      <NumberInput
        label="Price"
        name="price"
        locale="nl-NL"
        format={{ style: "currency", currency: "EUR" }}
        onValueChange={onValueChange}
      />,
    );
    type("1.250,5");
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.keyDown(field(), { key: "Enter" });
    expect(onValueChange).toHaveBeenLastCalledWith(1250.5);
    expect(field().value.replace(/\s/g, " ")).toBe("€ 1.250,50");
    // A form gets the plain number.
    expect(document.querySelector<HTMLInputElement>("input[name=price]")!.value).toBe("1250.5");
    type("abc");
    act(() => field().blur());
    expect(field().value.replace(/\s/g, " ")).toBe("€ 1.250,50");
    type("");
    act(() => field().blur());
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it("steps from what is being typed", () => {
    render(<NumberInput label="Guests" defaultValue={1} />);
    type("20");
    fireEvent.keyDown(field(), { key: "ArrowUp" });
    expect(field().value).toBe("21");
  });

  it("can't be changed when read-only", () => {
    render(<NumberInput label="Guests" defaultValue={2} readOnly buttons="sides" />);
    fireEvent.keyDown(field(), { key: "ArrowUp" });
    expect(field().value).toBe("2");
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Decrease" }).disabled).toBe(true);
  });

  it("uses the wheel only with focus, and only when asked", () => {
    render(<NumberInput label="Guests" defaultValue={2} stepOnWheel />);
    fireEvent.wheel(field(), { deltaY: -10 });
    expect(field().value).toBe("2");
    act(() => field().focus());
    fireEvent.wheel(field(), { deltaY: -10 });
    expect(field().value).toBe("3");
  });
});
