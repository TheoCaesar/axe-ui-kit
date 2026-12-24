import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ScrollArea } from "./scroll-area";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it("<ScrollArea> shows where there is more", () => {
  vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(500);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(100);
  const { container } = render(
    <ScrollArea maxHeight={100} label="Rules" hint="fade">
      Text
    </ScrollArea>,
  );
  const root = container.firstElementChild as HTMLElement;
  const viewport = screen.getByRole("region", { name: "Rules" });
  expect(root.style.getPropertyValue("--nexa-scroll-height")).toBe("100px");
  expect(root.hasAttribute("data-more-bottom")).toBe(true);
  expect(root.hasAttribute("data-more-top")).toBe(false);
  expect(viewport.tabIndex).toBe(0);
  viewport.scrollTop = 400;
  fireEvent.scroll(viewport);
  expect(root.hasAttribute("data-more-bottom")).toBe(false);
  expect(root.hasAttribute("data-more-top")).toBe(true);
});

it("<ScrollArea> is no Tab stop when everything fits", () => {
  const { container } = render(<ScrollArea>Text</ScrollArea>);
  expect(container.querySelector("[tabindex]")).toBeNull();
});
