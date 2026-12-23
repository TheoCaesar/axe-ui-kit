import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Pagination } from "./pagination";

afterEach(cleanup);
const button = (name: string) => screen.getByRole("button", { name });
const current = () => document.querySelector("[aria-current=page]")?.textContent;

describe("<Pagination>", () => {
  it("changes page and marks the current one", () => {
    const onPageChange = vi.fn();
    render(<Pagination count={10} onPageChange={onPageChange} />);
    expect(screen.getByRole("navigation", { name: "Pagination" })).toBeTruthy();
    expect(current()).toBe("1");
    fireEvent.click(button("Next page"));
    fireEvent.click(button("Page 5"));
    expect(current()).toBe("5");
    expect(onPageChange.mock.calls).toEqual([[2], [5]]);
  });

  it("keeps the arrows focusable at the ends but inert", () => {
    const onPageChange = vi.fn();
    render(<Pagination count={3} defaultPage={3} onPageChange={onPageChange} />);
    const next = button("Next page") as HTMLButtonElement;
    expect(next.getAttribute("aria-disabled")).toBe("true");
    expect(next.disabled).toBe(false);
    fireEvent.click(next);
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it("shows the range and keeps the first row when the page size changes", () => {
    const onPageSizeChange = vi.fn();
    render(
      <Pagination
        total={97}
        defaultPage={5}
        showRange
        pageSizeOptions={[10, 25]}
        onPageSizeChange={onPageSizeChange}
      />,
    );
    expect(screen.getByText("41–50 of 97")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Rows per page"), { target: { value: "25" } });
    expect(onPageSizeChange).toHaveBeenCalledWith(25);
    expect(screen.getByText("26–50 of 97")).toBeTruthy();
  });

  it("has the rows per page before the buttons when split", () => {
    const { container } = render(
      <Pagination total={97} showRange align="split" pageSizeOptions={[10, 25]} />,
    );
    const nav = container.querySelector("nav")!;
    expect(nav.classList.contains("nexa-pagination--split")).toBe(true);
    expect([...nav.children].map((child) => child.className)).toEqual([
      "nexa-pagination__range",
      "nexa-pagination__size",
      "nexa-pagination__list",
    ]);
  });

  it("renders links and leaves Ctrl+click to the browser", () => {
    const onPageChange = vi.fn();
    render(<Pagination count={5} getHref={(p) => `#p${p}`} onPageChange={onPageChange} />);
    const link = screen.getByRole("link", { name: "Page 3" });
    expect(link.getAttribute("href")).toBe("#p3");
    expect(fireEvent.click(link, { ctrlKey: true })).toBe(true);
    expect(onPageChange).not.toHaveBeenCalled();
    expect(fireEvent.click(link)).toBe(false);
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it("jumps to a typed page, has a compact form and translated labels", () => {
    render(<Pagination count={9} compact showJump labels={{ jump: "Ga naar", next: "Volgende" }} />);
    const input = screen.getByLabelText("Ga naar");
    fireEvent.change(input, { target: { value: "42" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.getByText("Page 9 of 9")).toBeTruthy();
    expect(button("Volgende")).toBeTruthy();
  });
});
