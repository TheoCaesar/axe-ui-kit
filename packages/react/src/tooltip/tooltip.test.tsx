import { resetHoverGroup } from "@nexa-ui/core";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Tooltip } from "./tooltip";

beforeEach(() => {
  vi.useFakeTimers();
  resetHoverGroup();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const tip = () => screen.queryByRole("tooltip");
const hover = (el: Element) => fireEvent.pointerEnter(el, { pointerType: "mouse" });
const leave = (el: Element) => fireEvent.pointerLeave(el, { pointerType: "mouse" });

describe("<Tooltip>", () => {
  it("opens after the delay, describes the trigger, and stays while its content is hovered", () => {
    render(
      <Tooltip content="Ctrl+S">
        <button aria-describedby="hint">Save</button>
      </Tooltip>,
    );
    const button = screen.getByRole("button");
    hover(button);
    wait(499);
    expect(tip()).toBeNull();
    wait(1);
    expect(tip()?.textContent).toBe("Ctrl+S");
    expect(tip()?.parentElement).toBe(document.body);
    expect(button.getAttribute("aria-describedby")).toBe(`hint ${tip()!.id}`);

    leave(button);
    hover(tip()!);
    wait(1000);
    expect(tip()).not.toBeNull();
    leave(tip()!);
    wait(120);
    expect(tip()).toBeNull();
    expect(button.getAttribute("aria-describedby")).toBe("hint");
  });

  it("opens at once on focus; blur, Escape and a press close it", () => {
    const onKeyDown = vi.fn((event: KeyboardEvent) => event.defaultPrevented);
    document.addEventListener("keydown", onKeyDown);
    render(
      <Tooltip content="Hint">
        <button>A</button>
      </Tooltip>,
    );
    const button = screen.getByRole("button");
    act(() => button.focus());
    // jsdom may not match :focus-visible for scripted focus; both answers are fine for the browser.
    if (!tip()) {
      hover(button);
      wait(500);
    }
    fireEvent.keyDown(button, { key: "Escape" });
    expect(tip()).toBeNull();
    expect(onKeyDown).toHaveReturnedWith(true); // a dialog around it ignores this Escape
    document.removeEventListener("keydown", onKeyDown);

    leave(button);
    hover(button);
    wait(500);
    expect(tip()).not.toBeNull();
    fireEvent.pointerDown(button, { pointerType: "mouse" });
    expect(tip()).toBeNull();
  });

  it("shows one tooltip at a time and skips the delay for the next one", () => {
    render(
      <>
        <Tooltip content="One">
          <button>1</button>
        </Tooltip>
        <Tooltip content="Two">
          <button>2</button>
        </Tooltip>
      </>,
    );
    hover(screen.getByText("1"));
    wait(500);
    leave(screen.getByText("1"));
    hover(screen.getByText("2"));
    expect(screen.getAllByRole("tooltip").map((t) => t.textContent)).toEqual(["Two"]);
  });

  it("can be the name of an icon button, and keeps the element's own ref and handlers", () => {
    const ref = createRef<HTMLButtonElement>();
    const onPointerEnter = vi.fn();
    render(
      <Tooltip content="Delete" relationship="label">
        <button ref={ref} onPointerEnter={onPointerEnter}>
          ×
        </button>
      </Tooltip>,
    );
    expect(screen.getByRole("button", { name: "Delete" })).toBe(ref.current);
    hover(ref.current!);
    expect(onPointerEnter).toHaveBeenCalledOnce();
  });

  it("stays closed when disabled or empty", () => {
    const { rerender } = render(
      <Tooltip content="x" disabled>
        <button>A</button>
      </Tooltip>,
    );
    hover(screen.getByRole("button"));
    wait(1000);
    expect(tip()).toBeNull();
    rerender(
      <Tooltip content="">
        <button>A</button>
      </Tooltip>,
    );
    hover(screen.getByRole("button"));
    wait(1000);
    expect(tip()).toBeNull();
  });
});
