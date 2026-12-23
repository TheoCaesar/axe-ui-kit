import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Divider } from "./divider";

afterEach(cleanup);

describe("<Divider>", () => {
  it("is a separator", () => {
    render(<Divider orientation="vertical" className="mine" />);
    const line = screen.getByRole("separator");
    expect(line.getAttribute("aria-orientation")).toBe("vertical");
    expect(line.className).toContain("nexa-divider--vertical");
    expect(line.className).toContain("mine");
    expect(line.childElementCount).toBe(0);
  });

  it("keeps its text readable", () => {
    render(<Divider>or</Divider>);
    expect(screen.queryByRole("separator")).toBeNull();
    expect(screen.getByText("or").className).toBe("nexa-divider__label");
  });

  it("can be decorative", () => {
    const { container } = render(<Divider decorative />);
    expect(container.firstElementChild?.getAttribute("role")).toBe("none");
  });
});
