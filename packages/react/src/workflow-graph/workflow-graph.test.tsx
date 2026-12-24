import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WorkflowGraph } from "./workflow-graph";

afterEach(cleanup);

const steps = [
  { id: "build", label: "Build", status: "success" as const, meta: "2m" },
  { id: "test", label: "Test", after: ["build"], status: "running" as const },
  { id: "deploy", label: "Deploy", after: [{ id: "test", label: "Passed" }] },
];

describe("<WorkflowGraph>", () => {
  it("is a list of steps, with the status and what comes before", () => {
    const { container } = render(<WorkflowGraph label="Release" steps={steps} />);
    expect(screen.getByRole("list", { name: "Release" })).toBeTruthy();
    expect(screen.getAllByRole("listitem").map((one) => one.textContent)).toEqual([
      "Build2m, Done",
      "Test, Running, after Build",
      "Deploy, Not started, after Test",
    ]);
    expect(screen.queryByRole("button")).toBeNull();
    expect(container.querySelector(".nexa-workflow__line-label")?.textContent).toBe("Passed");
  });

  it("has buttons that you can walk through", () => {
    const onStepSelect = vi.fn();
    render(<WorkflowGraph label="Release" steps={steps} onStepSelect={onStepSelect} selectedId="build" />);
    const [build, test] = screen.getAllByRole("button");
    expect(build!.getAttribute("aria-current")).toBe("true");
    build!.focus();
    fireEvent.keyDown(build!, { key: "ArrowRight" });
    expect(document.activeElement).toBe(test);
    fireEvent.click(test!);
    expect(onStepSelect).toHaveBeenCalledWith(steps[1]);
  });

  it("lights up the way through a step", () => {
    const more = [...steps, { id: "docs", label: "Docs" }];
    const { container } = render(<WorkflowGraph label="Release" steps={more} />);
    fireEvent.pointerEnter(
      screen.getAllByRole("listitem").find((one) => one.textContent!.startsWith("Test"))!,
    );
    expect(container.querySelectorAll(".nexa-workflow__line--active").length).toBeGreaterThan(0);
    const dimmed = [...container.querySelectorAll("[class*='step--dimmed']")].map((one) => one.textContent);
    expect(dimmed).toHaveLength(1);
    expect(dimmed[0]).toContain("Docs");
  });
});
