import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Spinner } from "../spinner/spinner";
import { CircularProgress, Progress } from "./progress";

afterEach(cleanup);

describe("<Spinner>", () => {
  it("is a labelled status by default and decorative with label={null}", () => {
    const { container, rerender } = render(<Spinner size="lg" />);
    const spinner = screen.getByRole("status");
    expect(spinner.textContent).toBe("Loading");
    expect(spinner.className).toBe("nexa-spinner nexa-spinner--lg nexa-spinner--primary");

    rerender(<Spinner label={null} />);
    expect(screen.queryByRole("status")).toBeNull();
    expect(container.querySelector(".nexa-spinner")?.getAttribute("aria-hidden")).toBe("true");
  });
});

describe("<Progress>", () => {
  it("is a labelled progressbar with its value", () => {
    const { container } = render(<Progress label="Uploading" value={3} max={12} showValue />);
    const bar = screen.getByRole("progressbar", { name: "Uploading" });
    expect(bar.getAttribute("aria-valuenow")).toBe("3");
    expect(bar.getAttribute("aria-valuemax")).toBe("12");
    expect(bar.getAttribute("aria-valuetext")).toBe("25%");
    expect(screen.getByText("25%").getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector<HTMLElement>(".nexa-progress__bar")?.style.transform).toBe(
      "translateX(-75%)",
    );
  });

  it("formats the value and draws a buffer", () => {
    const { container } = render(
      <Progress
        aria-label="Files"
        value={2}
        max={5}
        buffer={4}
        showValue
        formatValue={(_, v) => `${v} of 5 files`}
      />,
    );
    const bar = screen.getByRole("progressbar", { name: "Files" });
    expect(bar.getAttribute("aria-valuetext")).toBe("2 of 5 files");
    expect(screen.getByText("2 of 5 files")).toBeTruthy();
    expect(container.querySelector<HTMLElement>(".nexa-progress__buffer")?.style.transform).toBe(
      "translateX(-20%)",
    );
    expect(container.querySelector(".nexa-progress")?.getAttribute("aria-label")).toBeNull();
  });

  it("can have the value at the end, below, or in a label that moves along", () => {
    const { container, rerender } = render(
      <Progress label="Uploading" value={40} showValue valuePosition="floating-top" />,
    );
    const root = container.querySelector<HTMLElement>(".nexa-progress")!;
    expect(root.className).toContain("nexa-progress--value-floating-top");
    expect(root.outerHTML).toContain("--_at: 40%");
    expect(screen.getAllByText("40%")).toHaveLength(1);
    rerender(<Progress label="Uploading" value={40} showValue valuePosition="end" />);
    expect(root.className).toContain("nexa-progress--value-end");
  });

  it("is indeterminate without a value", () => {
    const { container } = render(<Progress aria-label="Loading" striped animated />);
    const bar = screen.getByRole("progressbar");
    expect(bar.hasAttribute("aria-valuenow")).toBe(false);
    expect(bar.getAttribute("aria-busy")).toBe("true");
    expect(container.querySelector(".nexa-progress")?.className).toContain("nexa-progress--indeterminate");
  });
});

describe("<CircularProgress>", () => {
  it("draws the arc and shows the value inside", () => {
    const { container } = render(<CircularProgress aria-label="Storage" value={100} showValue />);
    const ring = screen.getByRole("progressbar", { name: "Storage" });
    expect(ring.getAttribute("aria-valuenow")).toBe("100");
    expect(screen.getByText("100%")).toBeTruthy();
    expect(container.querySelector(".nexa-progress-circle__bar")?.getAttribute("stroke-dashoffset")).toBe(
      "0",
    );
  });

  it("can be half a circle", () => {
    const { container } = render(<CircularProgress shape="half" aria-label="Storage" value={50} />);
    expect(container.querySelector(".nexa-progress-circle--half")).not.toBeNull();
    const bar = container.querySelector(".nexa-progress-circle__bar")!;
    const length = Number(bar.getAttribute("stroke-dasharray")!.split(" ")[0]);
    expect(Number(bar.getAttribute("stroke-dashoffset"))).toBeCloseTo(length / 2);
  });

  it("spins when indeterminate", () => {
    const { container } = render(<CircularProgress aria-label="Loading" />);
    expect(container.querySelector(".nexa-progress-circle--indeterminate")).not.toBeNull();
    expect(container.querySelector(".nexa-progress-circle__bar")?.hasAttribute("stroke-dasharray")).toBe(
      false,
    );
  });
});
