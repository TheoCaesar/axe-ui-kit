import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Toaster, toast } from "./toast";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  act(() => {
    toast.dismissAll();
    vi.runAllTimers();
  });
  cleanup();
  vi.useRealTimers();
});
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe("<Toaster>", () => {
  it("is a polite live region from the start and shows toasts for their duration", () => {
    render(<Toaster duration={1000} />);
    const region = screen.getByRole("region", { name: /Notifications/ });
    expect(region.getAttribute("aria-live")).toBe("polite");
    act(() => void toast.success("Saved", { description: "All good" }));
    expect(screen.getByText("Saved").closest("li")?.className).toContain("nexa-toast--success");
    expect(screen.queryByRole("alert")).toBeNull();
    wait(1000);
    expect(screen.getByText("Saved").closest("li")?.dataset.state).toBe("closing");
    wait(200);
    expect(screen.queryByText("Saved")).toBeNull();
  });

  it("announces errors at once and runs the action", () => {
    const onClick = vi.fn();
    render(<Toaster />);
    act(() => void toast.error("Failed", { action: { label: "Retry", onClick } }));
    expect(screen.getByRole("alert").textContent).toBe("Failed");
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onClick).toHaveBeenCalledOnce();
    wait(200);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("pauses while focused and moves focus there with F8 and back after closing", () => {
    render(
      <>
        <button>App</button>
        <Toaster duration={1000} />
      </>,
    );
    act(() => screen.getByText("App").focus());
    act(() => void toast.info("Hello"));
    fireEvent.keyDown(document.activeElement!, { key: "F8" });
    expect(document.activeElement).toBe(screen.getByRole("region"));
    wait(5000);
    expect(screen.queryByText("Hello")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(document.activeElement).toBe(screen.getByText("App"));
    wait(200);
    expect(screen.queryByText("Hello")).toBeNull();
  });
});
