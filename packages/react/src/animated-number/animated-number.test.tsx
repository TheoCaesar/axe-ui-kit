import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AnimatedNumber } from "./animated-number";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("<AnimatedNumber> counts, and tells screen readers the real number at once", () => {
  const { container, rerender } = render(
    <AnimatedNumber value={1500} locale="en" suffix="+" duration={500} startWhenVisible={false} />,
  );
  const moving = () => container.querySelector("[aria-hidden]")!.textContent;
  expect(moving()).toBe("0+");
  expect(container.querySelector(".nexa-visually-hidden")!.textContent).toBe("1,500+");
  act(() => vi.advanceTimersByTime(600));
  expect(moving()).toBe("1,500+");
  rerender(<AnimatedNumber value={2000} locale="en" suffix="+" duration={500} startWhenVisible={false} />);
  expect(moving()).toBe("1,500+");
  act(() => vi.advanceTimersByTime(600));
  expect(moving()).toBe("2,000+");
});
