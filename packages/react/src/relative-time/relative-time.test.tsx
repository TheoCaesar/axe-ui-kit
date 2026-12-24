import { act, cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { RelativeTime } from "./relative-time";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("<RelativeTime> stays right", () => {
  vi.useFakeTimers({ now: new Date("2026-08-12T12:00:00Z") });
  const { container, rerender } = render(<RelativeTime value="2026-08-12T11:58:30Z" locale="en" />);
  const time = container.querySelector("time")!;
  expect(time.textContent).toBe("1 minute ago");
  expect(time.dateTime).toBe("2026-08-12T11:58:30.000Z");
  expect(time.title).toContain("August 12, 2026");
  act(() => vi.advanceTimersByTime(60_000));
  expect(time.textContent).toBe("2 minutes ago");
  rerender(
    <RelativeTime value="2026-08-12T11:00:00Z" now="2026-08-12T14:00:00Z" locale="en" format="narrow" />,
  );
  expect(time.textContent).toBe("3h ago");
});
