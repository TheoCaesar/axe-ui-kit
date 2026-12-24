import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Collapsible } from "./collapsible";

afterEach(cleanup);

describe("<Collapsible>", () => {
  it("opens and closes, and its panel can't be reached while closed", () => {
    const onOpenChange = vi.fn();
    const { container } = render(
      <Collapsible label="Show details" openLabel="Hide details" onOpenChange={onOpenChange}>
        <button>Inside</button>
      </Collapsible>,
    );
    const panel = container.querySelector(".nexa-collapsible__panel")!;
    expect(panel.hasAttribute("inert")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Show details" }));
    const trigger = screen.getByRole("button", { name: "Hide details" });
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(trigger.getAttribute("aria-controls")).toBe(panel.id);
    expect(panel.hasAttribute("inert")).toBe(false);
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it("can be controlled, disabled and without an arrow", () => {
    const onOpenChange = vi.fn();
    const { container, rerender } = render(
      <Collapsible label="A" open={false} onOpenChange={onOpenChange} chevronPosition="none" />,
    );
    fireEvent.click(screen.getByRole("button"));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(container.firstElementChild?.getAttribute("data-state")).toBe("closed");
    expect(container.querySelector(".nexa-collapsible__chevron")).toBeNull();
    rerender(<Collapsible label="A" disabled />);
    expect(screen.getByRole<HTMLButtonElement>("button").disabled).toBe(true);
  });
});
