import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MenuItem } from "../menu/menu";
import { BackButton, CloseButton, MoreButton } from "./utility-buttons";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("<BackButton>", () => {
  it("goes one page back", () => {
    const back = vi.spyOn(history, "back").mockImplementation(() => {});
    vi.spyOn(history, "length", "get").mockReturnValue(3);
    render(<BackButton />);
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(back).toHaveBeenCalledOnce();
  });

  it("leaves it to you after preventDefault", () => {
    const back = vi.spyOn(history, "back").mockImplementation(() => {});
    render(<BackButton iconOnly onClick={(event) => event.preventDefault()} />);
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(back).not.toHaveBeenCalled();
  });

  it("is a link when it knows where to go", () => {
    render(
      <BackButton href="/orders" data-test="x">
        All orders
      </BackButton>,
    );
    const link = screen.getByRole("link", { name: "All orders" });
    expect(link.getAttribute("href")).toBe("/orders");
    expect(link.getAttribute("data-test")).toBe("x");
  });
});

it("<CloseButton> has a name", () => {
  const onClick = vi.fn();
  render(<CloseButton label="Close the filters" size="sm" onClick={onClick} />);
  const button = screen.getByRole("button", { name: "Close the filters" });
  expect(button.className).toContain("nexa-button--icon-only");
  fireEvent.click(button);
  expect(onClick).toHaveBeenCalledOnce();
});

it("<MoreButton> opens a menu", () => {
  const onClick = vi.fn();
  render(
    <MoreButton orientation="vertical" label="Actions for Anna">
      <MenuItem onClick={onClick}>Rename</MenuItem>
    </MoreButton>,
  );
  const button = screen.getByRole("button", { name: "Actions for Anna" });
  expect(button.getAttribute("aria-haspopup")).toBe("menu");
  fireEvent.click(button);
  fireEvent.click(screen.getByRole("menuitem", { name: "Rename" }));
  expect(onClick).toHaveBeenCalledOnce();
  expect(screen.queryByRole("menu")).toBeNull();
});
