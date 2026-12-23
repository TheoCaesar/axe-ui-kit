import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Rating } from "./rating";

afterEach(cleanup);
const star = (name: string) => screen.getByRole<HTMLInputElement>("radio", { name });
const fills = () =>
  [...document.querySelectorAll<HTMLElement>(".nexa-rating__item")].map((item) =>
    item.style.getPropertyValue("--nexa-rating-fill"),
  );

describe("<Rating>", () => {
  it("is a group of radios", () => {
    const onValueChange = vi.fn();
    render(<Rating label="Your rating" max={3} name="stars" required onValueChange={onValueChange} />);
    expect(screen.getByRole("radiogroup", { name: /Your rating/ }).getAttribute("aria-required")).toBe(
      "true",
    );
    fireEvent.click(star("2 of 3"));
    expect(onValueChange).toHaveBeenCalledWith(2);
    expect(star("2 of 3").checked).toBe(true);
    expect(fills()).toEqual(["100%", "100%", "0%"]);
  });

  it("shows the stars under the mouse", () => {
    const onHoverChange = vi.fn();
    render(
      <Rating
        aria-label="Rating"
        allowHalf
        max={2}
        showLabel
        defaultValue={0.5}
        onHoverChange={onHoverChange}
      />,
    );
    fireEvent.pointerEnter(star("1.5 of 2"), { pointerType: "mouse" });
    expect(fills()).toEqual(["100%", "50%"]);
    expect(document.querySelector(".nexa-rating__text")!.textContent).toBe("1.5 of 2");
    fireEvent.pointerLeave(screen.getByRole("radiogroup"));
    expect(fills()).toEqual(["50%", "0%"]);
    expect(onHoverChange.mock.calls).toEqual([[1.5], [null]]);
  });

  it("can be cleared by pressing again, or with a key", () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<Rating defaultValue={3} onValueChange={onValueChange} />);
    fireEvent.click(star("3 of 5"));
    expect(onValueChange).not.toHaveBeenCalled();
    rerender(<Rating clearable onValueChange={onValueChange} />);
    fireEvent.click(star("3 of 5"));
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    fireEvent.click(star("4 of 5"));
    fireEvent.keyDown(star("4 of 5"), { key: "Delete" });
    expect(onValueChange.mock.calls).toEqual([[null], [4], [null]]);
  });

  it("only shows an average when read-only", () => {
    render(<Rating readOnly label="Reviews" value={4.3} />);
    expect(screen.getByRole("img", { name: "Reviews 4.3 of 5" })).toBeTruthy();
    expect(screen.queryByRole("radio")).toBeNull();
    expect(fills().at(-1)).toBe("30%");
  });
});
