import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Stat, StatGroup } from "./stat";

afterEach(cleanup);

describe("<Stat>", () => {
  it("shows the number and how it changed", () => {
    const { container } = render(
      <Stat
        label="Revenue"
        value={12480}
        unit="EUR"
        change={12.5}
        helpText="since May"
        locale="en-US"
        chart={<svg data-testid="chart" />}
      />,
    );
    const stat = screen.getByRole("group", { name: "Revenue" });
    expect(stat.querySelector(".nexa-stat__value")?.textContent).toBe("12,480 EUR");
    const change = container.querySelector(".nexa-stat__change");
    expect(change?.textContent).toBe("Up 12.5%");
    expect(change?.className).toContain("nexa-stat__change--good");
    expect(screen.getByText("since May").className).toBe("nexa-stat__help");
    expect(screen.getByTestId("chart").parentElement?.className).toBe("nexa-stat__chart");
  });

  it("hides the numbers while loading", () => {
    const { container } = render(<Stat label="Users" value={5} change={1} loading />);
    expect(screen.getByRole("group").getAttribute("aria-busy")).toBe("true");
    expect(container.querySelector(".nexa-stat__value")?.textContent).toBe("Loading");
    expect(container.querySelector(".nexa-skeleton")).not.toBeNull();
    expect(container.querySelector(".nexa-stat__change")).toBeNull();
  });
});

describe("<StatGroup>", () => {
  it("lays out its stats", () => {
    const { container } = render(<StatGroup variant="divided" className="mine" />);
    expect(container.firstElementChild?.className).toBe("nexa-stat-group nexa-stat-group--divided mine");
  });
});
