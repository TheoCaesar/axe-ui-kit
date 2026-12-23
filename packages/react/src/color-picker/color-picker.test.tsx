import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ColorPanel } from "./color-panel";
import { ColorPicker } from "./color-picker";

afterEach(cleanup);
const field = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Brand" });
const popup = () => screen.queryByRole("dialog", { name: "Choose colour" });
const open = () => fireEvent.click(screen.getByRole("button", { name: "Choose colour" }));
const type = (value: string) => {
  act(() => field().focus());
  fireEvent.change(field(), { target: { value } });
};

describe("<ColorPicker>", () => {
  it("reads a typed colour, and puts back nonsense", () => {
    const onValueChange = vi.fn();
    render(<ColorPicker label="Brand" name="brand" clearable onValueChange={onValueChange} />);
    type("rgb(255, 0, 0)");
    fireEvent.keyDown(field(), { key: "Enter" });
    expect(onValueChange).toHaveBeenLastCalledWith("#ff0000");
    expect(document.querySelector<HTMLInputElement>("input[name=brand]")!.value).toBe("#ff0000");
    type("blurple");
    act(() => field().blur());
    expect(field().value).toBe("#ff0000");
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it("picks with the square and the bars", () => {
    render(<ColorPicker label="Brand" defaultValue="#ff0000" alpha />);
    open();
    const thumb = screen.getByRole("slider", { name: "Saturation and brightness" });
    expect(document.activeElement).toBe(thumb);
    expect(thumb.getAttribute("aria-valuetext")).toBe("Saturation 100%, brightness 100%");
    fireEvent.keyDown(thumb, { key: "PageDown" });
    expect(field().value).toBe("#e60000");
    fireEvent.change(screen.getByRole("slider", { name: "Hue" }), { target: { value: "120" } });
    expect(field().value).toBe("#00e600");
    fireEvent.change(screen.getByRole("slider", { name: "Opacity" }), { target: { value: "50" } });
    expect(field().value).toBe("#00e60080");
  });

  it("keeps the hue while the colour is black", () => {
    render(<ColorPicker label="Brand" defaultValue="#00ff00" />);
    open();
    const thumb = screen.getByRole("slider", { name: "Saturation and brightness" });
    for (let i = 0; i < 10; i++) fireEvent.keyDown(thumb, { key: "PageDown" });
    expect(field().value).toBe("#000000");
    expect(screen.getByRole<HTMLInputElement>("slider", { name: "Hue" }).value).toBe("120");
  });

  it("can offer only ready-made colours", () => {
    const swatches = [{ color: "#ff0000", label: "Red" }, "#00ff00"];
    render(<ColorPicker label="Brand" swatches={swatches} swatchesOnly />);
    expect(field().readOnly).toBe(true);
    fireEvent.click(field());
    expect(screen.queryByRole("slider")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Red" }));
    expect(field().value).toBe("#ff0000");
    expect(popup()).toBeNull();
    expect(document.activeElement).toBe(field());
  });
});

describe("<ColorPanel>", () => {
  it("shows which ready-made colour is chosen, and follows a new value", () => {
    const { rerender } = render(<ColorPanel value="#FFF" swatches={["#ffffff", "#ff0000"]} format="rgb" />);
    const pressed = () =>
      screen.getAllByRole("button").map((swatch) => swatch.getAttribute("aria-pressed") === "true");
    expect(pressed()).toEqual([true, false]);
    rerender(<ColorPanel value="#ff0000" swatches={["#ffffff", "#ff0000"]} format="rgb" />);
    expect(pressed()).toEqual([false, true]);
    expect(screen.getByRole("slider", { name: /Saturation/ }).getAttribute("aria-valuenow")).toBe("100");
  });
});
