import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CookieNotice } from "./cookie-notice";

afterEach(() => {
  cleanup();
  localStorage.clear();
});
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

describe("<CookieNotice>", () => {
  it("asks once", () => {
    const onDecide = vi.fn();
    const { unmount } = render(<CookieNotice onDecide={onDecide} />);
    expect(screen.getByRole("region", { name: "Cookies on this site" })).toBeTruthy();
    press("Only necessary");
    expect(onDecide).toHaveBeenCalledWith(expect.objectContaining({ accepted: ["necessary"] }));
    expect(screen.queryByRole("region")).toBeNull();
    unmount();
    render(<CookieNotice />);
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("lets people choose, and starts with their last answer", () => {
    const onDecide = vi.fn();
    render(<CookieNotice open onDecide={onDecide} />);
    press("Let me choose");
    expect(screen.getByRole<HTMLInputElement>("switch", { name: "Necessary" }).disabled).toBe(true);
    fireEvent.click(screen.getByRole("switch", { name: "Statistics" }));
    press("Save my choice");
    expect(onDecide).toHaveBeenLastCalledWith(
      expect.objectContaining({ accepted: ["necessary", "statistics"] }),
    );
    cleanup();
    render(<CookieNotice open />);
    press("Let me choose");
    expect(screen.getByRole<HTMLInputElement>("switch", { name: "Statistics" }).checked).toBe(true);
  });
});
