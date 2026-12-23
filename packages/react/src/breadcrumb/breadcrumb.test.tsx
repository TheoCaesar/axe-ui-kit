import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Breadcrumb } from "./breadcrumb";

afterEach(cleanup);
const items = ["Home", "Shop", "Shoes", "Running", "Runner 3"].map((label) => ({
  label,
  href: `/${label.toLowerCase()}`,
}));

describe("<Breadcrumb>", () => {
  it("links to every page except the current one", () => {
    render(<Breadcrumb items={items} />);
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(nav).getAllByRole("link")).toHaveLength(4);
    expect(screen.getByText("Runner 3").parentElement?.getAttribute("aria-current")).toBe("page");
    expect(nav.querySelectorAll(".nexa-breadcrumb__separator")).toHaveLength(4);
  });

  it("lets a router take over", () => {
    const onItemClick = vi.fn((_, event) => event.preventDefault());
    render(<Breadcrumb items={items} onItemClick={onItemClick} separator={<b>*</b>} />);
    expect(fireEvent.click(screen.getByRole("link", { name: "Shop" }))).toBe(false);
    expect(onItemClick.mock.calls[0]?.[0]).toBe(items[1]);
    expect(screen.getAllByText("*")).toHaveLength(4);
  });

  it("puts hidden pages in a menu", () => {
    render(<Breadcrumb items={items} maxItems={3} />);
    expect(screen.queryByText("Shop")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Show hidden pages" }));
    const menu = screen.getByRole("menu");
    expect(
      within(menu)
        .getAllByRole("menuitem")
        .map((el) => el.getAttribute("href")),
    ).toEqual(["/shop", "/shoes"]);
  });

  it("can show them in place, and moves focus to the first", async () => {
    render(<Breadcrumb items={items} maxItems={3} collapseMode="expand" />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Show hidden pages" })));
    expect(screen.queryByRole("button")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "Shop" }));
  });
});
