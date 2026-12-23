import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Badge, BadgeAnchor } from "./badge";

afterEach(cleanup);

describe("<Badge>", () => {
  it("renders a styled label and passes native props", () => {
    render(
      <Badge color="success" variant="solid" pill data-testid="b">
        Paid
      </Badge>,
    );
    const badge = screen.getByTestId("b");
    expect(badge.textContent).toBe("Paid");
    expect(badge.className).toBe(
      "nexa-badge nexa-badge--solid nexa-badge--success nexa-badge--md nexa-badge--pill",
    );
  });
});

describe("<BadgeAnchor>", () => {
  it("shows a capped count on its children", () => {
    const { container } = render(
      <BadgeAnchor content={150}>
        <button>Inbox</button>
      </BadgeAnchor>,
    );
    const indicator = container.querySelector(".nexa-badge--floating");
    expect(indicator?.textContent).toBe("99+");
    expect(indicator?.getAttribute("aria-hidden")).toBeNull();
    expect(screen.getByRole("button", { name: "Inbox" })).toBeTruthy();
  });

  it("reads the label instead of the number", () => {
    const { container } = render(
      <BadgeAnchor content={4} label="4 unread messages">
        <span>Mail</span>
      </BadgeAnchor>,
    );
    expect(container.querySelector(".nexa-badge--floating")?.getAttribute("aria-hidden")).toBe("true");
    expect(screen.getByText("4 unread messages").className).toBe("nexa-badge-anchor__sr");
  });

  it("hides for zero and when invisible, and shows dots", () => {
    const { container, rerender } = render(<BadgeAnchor content={0}>x</BadgeAnchor>);
    expect(container.querySelector(".nexa-badge--hidden")).not.toBeNull();

    rerender(
      <BadgeAnchor content={3} invisible label="3 new">
        x
      </BadgeAnchor>,
    );
    expect(container.querySelector(".nexa-badge--hidden")).not.toBeNull();
    expect(screen.queryByText("3 new")).toBeNull();

    rerender(
      <BadgeAnchor dot color="success" overlap="circular" placement="bottom-end">
        x
      </BadgeAnchor>,
    );
    const dot = container.querySelector(".nexa-badge--dot");
    expect(dot?.textContent).toBe("");
    expect(dot?.getAttribute("aria-hidden")).toBe("true");
    expect(dot?.className).toContain("nexa-badge--circular");
  });
});
