import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { StatusIndicator } from "./status-indicator";

afterEach(cleanup);

it("<StatusIndicator> has a dot or an icon, and always a text", () => {
  const { container, rerender } = render(
    <StatusIndicator color="success" pulse>
      Online
    </StatusIndicator>,
  );
  expect(container.querySelector(".nexa-status__dot")).not.toBeNull();
  expect(container.firstElementChild?.className).toContain("nexa-status--pulse");
  rerender(
    <StatusIndicator color="danger" icon hideLabel>
      Failed
    </StatusIndicator>,
  );
  expect(container.querySelector(".nexa-status__dot")).toBeNull();
  expect(container.querySelector(".nexa-status__icon path")).not.toBeNull();
  expect(screen.getByText("Failed").className).toBe("nexa-visually-hidden");
});
