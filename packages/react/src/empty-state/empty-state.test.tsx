import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { EmptyState } from "./empty-state";

afterEach(cleanup);

describe("<EmptyState>", () => {
  it("renders title, text, icon and action", () => {
    const { container } = render(
      <EmptyState title="No projects yet" headingLevel={2} action={<button>New</button>}>
        Make one.
      </EmptyState>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "No projects yet" })).toBeTruthy();
    expect(container.querySelector(".nexa-empty-state__description")?.textContent).toBe("Make one.");
    expect(container.querySelector(".nexa-empty-state__icon--default svg")).not.toBeNull();
    expect(screen.getByRole("button", { name: "New" })).toBeTruthy();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("takes another icon or none, and can be announced", () => {
    const { container, rerender } = render(<EmptyState icon={<b>!</b>} title="A" announce />);
    expect(screen.getByRole("status")).toBeTruthy();
    expect(container.querySelector(".nexa-empty-state__icon b")).not.toBeNull();
    expect(container.querySelector(".nexa-empty-state__icon--default")).toBeNull();
    rerender(<EmptyState icon={false} title="A" />);
    expect(container.querySelector(".nexa-empty-state__icon")).toBeNull();
  });
});
