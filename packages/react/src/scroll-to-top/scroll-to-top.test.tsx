import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { ScrollToTop } from "./scroll-to-top";

afterEach(cleanup);

it("<ScrollToTop> appears after scrolling, and goes back up", async () => {
  const scrollTo = vi.fn();
  function Box() {
    const ref = useRef<HTMLDivElement>(null);
    return (
      <div>
        <div ref={ref} data-testid="box" />
        <ScrollToTop container={ref} threshold={50} showProgress />
      </div>
    );
  }
  render(<Box />);
  const box = screen.getByTestId("box");
  box.scrollTo = scrollTo;
  const button = screen.getByRole("button", { name: "Back to top" });
  expect(button.className).toContain("nexa-scroll-top--contained");
  expect(button.hasAttribute("data-visible")).toBe(false);
  box.scrollTop = 80;
  fireEvent.scroll(box);
  await waitFor(() => expect(button.hasAttribute("data-visible")).toBe(true));
  fireEvent.click(button);
  expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }));
  expect(document.activeElement).toBe(box);
});
