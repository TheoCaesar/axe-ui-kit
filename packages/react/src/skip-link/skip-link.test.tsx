import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { SkipLink, VisuallyHidden } from "./skip-link";

afterEach(cleanup);

it("<SkipLink> puts the focus on the content", () => {
  render(
    <>
      <SkipLink href="#main" />
      <main id="main">Content</main>
    </>,
  );
  fireEvent.click(screen.getByRole("link", { name: "Skip to content" }));
  expect(document.activeElement).toBe(screen.getByRole("main"));
});

it("<VisuallyHidden> hides only from the screen", () => {
  render(
    <VisuallyHidden as="div" focusable>
      Secret
    </VisuallyHidden>,
  );
  const hidden = screen.getByText("Secret");
  expect(hidden.tagName).toBe("DIV");
  expect(hidden.className).toBe("nexa-visually-hidden nexa-visually-hidden--focusable");
});
