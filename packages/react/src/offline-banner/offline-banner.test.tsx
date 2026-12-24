import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { OfflineBanner } from "./offline-banner";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it("<OfflineBanner> hears the browser", () => {
  const onLine = vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
  render(<OfflineBanner />);
  const status = screen.getByRole("status");
  expect(status.textContent).toBe("");
  onLine.mockReturnValue(false);
  fireEvent(window, new Event("offline"));
  expect(status.textContent).toContain("You are offline");
  onLine.mockReturnValue(true);
  fireEvent(window, new Event("online"));
  expect(status.textContent).toBe("You are back online.");
  act(() => vi.advanceTimersByTime(3000));
  expect(status.textContent).toBe("");
});

it("<OfflineBanner> can be told, and can try again", () => {
  const onRetry = vi.fn();
  render(<OfflineBanner online={false} onRetry={onRetry} placement="static" />);
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(onRetry).toHaveBeenCalledOnce();
});
