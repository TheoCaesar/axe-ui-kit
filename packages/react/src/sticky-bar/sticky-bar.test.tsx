import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { StickyBar } from "./sticky-bar";

afterEach(cleanup);

it("<StickyBar> has its mark on the right side", () => {
  const { container, rerender } = render(<StickyBar offset={16}>Save</StickyBar>);
  const bar = screen.getByText("Save");
  expect(bar.style.getPropertyValue("--nexa-sticky-offset")).toBe("16px");
  expect(container.lastElementChild?.className).toBe("nexa-sticky-bar__mark");
  rerender(
    <StickyBar placement="top" floating>
      Save
    </StickyBar>,
  );
  expect(container.firstElementChild?.className).toBe("nexa-sticky-bar__mark");
  expect(screen.getByText("Save").className).toContain("nexa-sticky-bar--floating");
});
