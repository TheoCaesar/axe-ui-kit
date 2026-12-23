import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Skeleton } from "./skeleton";

afterEach(cleanup);

describe("<Skeleton>", () => {
  it("draws one hidden shape with its size", () => {
    const { container } = render(<Skeleton variant="circular" width={48} animation="wave" />);
    const el = container.querySelector<HTMLElement>(".nexa-skeleton");
    expect(el?.className).toBe("nexa-skeleton nexa-skeleton--circular nexa-skeleton--wave");
    expect(el?.getAttribute("aria-hidden")).toBe("true");
    expect(el?.style.width).toBe("48px");
    expect(el?.style.height).toBe("48px");
  });

  it("draws a paragraph with a shorter last line", () => {
    const { container } = render(<Skeleton lines={3} lastLineWidth="40%" />);
    const lines = container.querySelectorAll<HTMLElement>(".nexa-skeleton-text > .nexa-skeleton--text");
    expect(lines).toHaveLength(3);
    expect(lines[2]?.style.width).toBe("40%");
  });

  it("wraps children while loading and shows them when done", () => {
    const { container, rerender } = render(
      <Skeleton>
        <h2>Ada Lovelace</h2>
      </Skeleton>,
    );
    expect(container.querySelector(".nexa-skeleton--has-children h2")).not.toBeNull();
    expect(screen.queryByRole("heading")).toBeNull(); // aria-hidden while loading

    rerender(
      <Skeleton loading={false}>
        <h2>Ada Lovelace</h2>
      </Skeleton>,
    );
    expect(container.querySelector(".nexa-skeleton")).toBeNull();
    expect(screen.getByRole("heading", { name: "Ada Lovelace" })).toBeTruthy();
  });
});
