import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { LoadingOverlay } from "./loading-overlay";

afterEach(cleanup);

it("<LoadingOverlay> blocks what is below, and gives the focus back", () => {
  const view = (loading: boolean) => (
    <LoadingOverlay loading={loading} label="Saving…">
      <button>Save</button>
    </LoadingOverlay>
  );
  const { container, rerender } = render(view(false));
  const button = screen.getByRole("button");
  button.focus();
  rerender(view(true));
  const content = container.querySelector(".nexa-loading-overlay__content")!;
  expect(content.hasAttribute("inert")).toBe(true);
  expect(screen.getByRole("status").textContent).toBe("Saving…");
  button.blur();
  rerender(view(false));
  expect(content.hasAttribute("inert")).toBe(false);
  expect(screen.getByRole("status").textContent).toBe("");
  expect(document.activeElement).toBe(button);
});
