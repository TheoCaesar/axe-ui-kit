import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ShowMore, TruncatedText } from "./show-more";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("<TruncatedText>", () => {
  it("has no button when everything fits", () => {
    render(<TruncatedText>Short</TruncatedText>);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("opens and closes a long text", () => {
    vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(200);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(60);
    const { container } = render(<TruncatedText lines={2}>Long</TruncatedText>);
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.getPropertyValue("--nexa-lines")).toBe("2");
    fireEvent.click(screen.getByRole("button", { name: "Show more" }));
    expect(root.hasAttribute("data-expanded")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Show less" }));
    expect(root.hasAttribute("data-expanded")).toBe(false);
  });
});

describe("<ShowMore>", () => {
  const rows = (count: number) => Array.from({ length: count }, (_, i) => <li key={i}>Row {i + 1}</li>);
  const visible = () =>
    [...document.querySelectorAll("li")].filter((li) => !li.hasAttribute("data-nexa-more-hidden")).length;

  it("shows the rest of a list, and moves the focus there", () => {
    render(
      <ShowMore initial={3}>
        <ul>{rows(8)}</ul>
      </ShowMore>,
    );
    expect(visible()).toBe(3);
    fireEvent.click(screen.getByRole("button", { name: "Show 5 more" }));
    expect(visible()).toBe(8);
    expect(document.activeElement?.textContent).toBe("Row 4");
    fireEvent.click(screen.getByRole("button", { name: "Show less" }));
    expect(visible()).toBe(3);
  });

  it("goes in steps", () => {
    const onShownChange = vi.fn();
    render(
      <ShowMore initial={2} step={3} onShownChange={onShownChange}>
        <ul>{rows(6)}</ul>
      </ShowMore>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Show 3 more" }));
    expect(visible()).toBe(5);
    fireEvent.click(screen.getByRole("button", { name: "Show 1 more" }));
    expect(visible()).toBe(6);
    expect(onShownChange.mock.calls.flat()).toEqual([5, 6]);
  });

  it("needs no button for a short list", () => {
    render(
      <ShowMore initial={5}>
        <ul>{rows(4)}</ul>
      </ShowMore>,
    );
    expect(screen.queryByRole("button")).toBeNull();
  });
});
