import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, expect, it } from "vitest";
import { ReadingProgress } from "./reading-progress";

afterEach(cleanup);

it("<ReadingProgress> follows a box that scrolls", async () => {
  function Box() {
    const ref = useRef<HTMLDivElement>(null);
    return (
      <div>
        <ReadingProgress container={ref} position="static" />
        <div
          data-testid="box"
          ref={(element) => {
            ref.current = element;
            if (!element) return;
            Object.defineProperty(element, "scrollHeight", { value: 300, configurable: true });
            Object.defineProperty(element, "clientHeight", { value: 100, configurable: true });
          }}
        />
      </div>
    );
  }
  render(<Box />);
  const bar = screen.getByRole("progressbar", { name: "Reading progress" });
  expect(bar.getAttribute("aria-valuenow")).toBe("0");
  const box = screen.getByTestId("box");
  box.scrollTop = 100;
  fireEvent.scroll(box);
  await waitFor(() => expect(bar.getAttribute("aria-valuenow")).toBe("50"));
  expect(bar.style.getPropertyValue("--nexa-progress")).toBe("0.5");
});
