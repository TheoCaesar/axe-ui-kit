import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CodeInput } from "./code-input";

afterEach(cleanup);
const field = () => screen.getByLabelText<HTMLInputElement>("Code");
const boxes = () => [...document.querySelectorAll(".nexa-code-input__slot")].map((slot) => slot.textContent);
const active = () =>
  [...document.querySelectorAll(".nexa-code-input__slot")].findIndex((slot) =>
    slot.hasAttribute("data-active"),
  );

describe("<CodeInput>", () => {
  it("fills the boxes and tells when it is complete", () => {
    const onValueChange = vi.fn();
    const onComplete = vi.fn();
    render(<CodeInput label="Code" length={4} onValueChange={onValueChange} onComplete={onComplete} />);
    expect(field().autocomplete).toBe("one-time-code");
    act(() => field().focus());
    expect(active()).toBe(0);
    fireEvent.change(field(), { target: { value: "12" } });
    expect(boxes()).toEqual(["1", "2", "", ""]);
    expect(active()).toBe(2);
    expect(onComplete).not.toHaveBeenCalled();
    fireEvent.change(field(), { target: { value: "12-34" } });
    expect(onValueChange).toHaveBeenLastCalledWith("1234");
    expect(onComplete.mock.calls).toEqual([["1234"]]);
    act(() => field().blur());
    expect(active()).toBe(-1);
  });

  it("moves with the arrows and selects what is there", () => {
    render(<CodeInput label="Code" defaultValue="123" />);
    act(() => field().focus());
    fireEvent.keyDown(field(), { key: "ArrowLeft" });
    expect(active()).toBe(2);
    expect([field().selectionStart, field().selectionEnd]).toEqual([2, 3]);
  });

  it("hides the code, and shows an error", () => {
    render(
      <CodeInput label="Code" mask defaultValue="12" length={3} invalid errorText="Wrong code" name="code" />,
    );
    expect(boxes()).toEqual(["•", "•", ""]);
    expect(field().type).toBe("password");
    expect(field().name).toBe("code");
    expect(document.getElementById(field().getAttribute("aria-describedby")!)!.textContent).toBe(
      "Wrong code",
    );
  });
});
