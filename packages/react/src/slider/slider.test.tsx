import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Slider } from "./slider";

afterEach(cleanup);

/** jsdom has no layout: pretend the rail is 100px wide, so 1px is 1%. */
function setup(container: HTMLElement) {
  const control = container.querySelector<HTMLElement>(".nexa-slider__control")!;
  const rail = container.querySelector<HTMLElement>(".nexa-slider__rail")!;
  rail.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 }) as DOMRect;
  return (type: string, clientX: number, target: Element = control) =>
    act(() => {
      const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientX, button: 0 });
      Object.assign(event, { pointerId: 1, isPrimary: true });
      target.dispatchEvent(event);
    });
}

describe("<Slider>", () => {
  it("works from the keyboard and commits every step", () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    render(
      <Slider
        label="Volume"
        defaultValue={40}
        formatValue={(v) => `${v}%`}
        showValue
        onValueChange={onValueChange}
        onValueCommit={onValueCommit}
      />,
    );
    const thumb = screen.getByRole("slider", { name: "Volume" });
    fireEvent.keyDown(thumb, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenLastCalledWith(41);
    expect(onValueCommit).toHaveBeenLastCalledWith(41);
    fireEvent.keyDown(thumb, { key: "PageUp" });
    expect(thumb.getAttribute("aria-valuenow")).toBe("51");
    expect(thumb.getAttribute("aria-valuetext")).toBe("51%");
    fireEvent.keyDown(thumb, { key: "End" });
    fireEvent.keyDown(thumb, { key: "End" });
    expect(onValueChange).toHaveBeenCalledTimes(3);
  });

  it("drags a range, with named thumbs, and sends it with a form", () => {
    const onValueCommit = vi.fn();
    function Host() {
      const [price, setPrice] = useState([20, 60]);
      return (
        <Slider
          label="Price"
          name="price"
          minDistance={10}
          value={price}
          onValueChange={setPrice}
          onValueCommit={onValueCommit}
        />
      );
    }
    const { container } = render(<Host />);
    const pointer = setup(container);
    expect(screen.getByRole("group", { name: "Price" })).toBeTruthy();
    const low = screen.getByRole("slider", { name: "Price Minimum" });
    pointer("pointerdown", 30);
    expect(document.activeElement).toBe(low);
    expect(low.hasAttribute("data-dragging")).toBe(true);
    pointer("pointermove", 90);
    expect(onValueCommit).not.toHaveBeenCalled();
    pointer("pointerup", 90);
    expect(onValueCommit).toHaveBeenCalledWith([50, 60]);
    expect(low.hasAttribute("data-dragging")).toBe(false);
    const inputs = [...container.querySelectorAll<HTMLInputElement>("[name=price]")];
    expect(inputs.map((i) => i.value)).toEqual(["50", "60"]);
  });

  it("doesn't change while read-only or disabled", () => {
    const onValueChange = vi.fn();
    const { container, rerender } = render(
      <Slider aria-label="Volume" value={40} readOnly onValueChange={onValueChange} />,
    );
    const pointer = setup(container);
    const thumb = screen.getByRole("slider", { name: "Volume" });
    pointer("pointerdown", 80);
    expect(document.activeElement).toBe(thumb);
    fireEvent.keyDown(thumb, { key: "ArrowRight" });
    rerender(<Slider aria-label="Volume" value={40} disabled onValueChange={onValueChange} />);
    pointer("pointerdown", 80);
    expect(thumb.hasAttribute("tabindex")).toBe(false);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("shows marks and the error text", () => {
    render(
      <Slider
        label="Size"
        step={null}
        marks={[{ value: 0, label: "S" }, { value: 30, label: "M" }, { value: 100 }]}
        defaultValue={0}
        invalid
        errorText="Too small"
      />,
    );
    const thumb = screen.getByRole("slider");
    expect(document.getElementById(thumb.getAttribute("aria-describedby")!)!.textContent).toBe("Too small");
    fireEvent.keyDown(thumb, { key: "ArrowRight" });
    expect(thumb.getAttribute("aria-valuenow")).toBe("30");
    expect(screen.getByText("M").closest("[data-active]")).toBeTruthy();
  });
});
