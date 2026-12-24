import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Countdown } from "./countdown";

beforeEach(() => void vi.useFakeTimers({ now: 0 }));
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("<Countdown> counts down and tells when it is over", () => {
  const onComplete = vi.fn();
  render(
    <Countdown
      to={62_000}
      units={["minute", "second"]}
      locale="en"
      completed="We are live!"
      onComplete={onComplete}
    />,
  );
  const timer = screen.getByRole("timer");
  expect(timer.textContent).toBe("01minute02seconds");
  act(() => vi.advanceTimersByTime(3000));
  expect(timer.textContent).toBe("00minutes59seconds");
  act(() => vi.advanceTimersByTime(60_000));
  expect(timer.textContent).toBe("We are live!");
  expect(onComplete).toHaveBeenCalledOnce();
});

it("<Countdown> can be a short text", () => {
  render(<Countdown to={3_600_000} variant="text" locale="en" />);
  expect(screen.getByRole("timer").textContent).toBe("0d01h00m00s");
});
