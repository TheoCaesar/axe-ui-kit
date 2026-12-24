import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeSwitch, useTheme } from "./theme-switch";

const theme = () => document.documentElement.getAttribute("data-nexa-theme");
beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.removeAttribute("data-nexa-theme");
  vi.unstubAllGlobals();
});

describe("<ThemeSwitch>", () => {
  it("sets the theme of the page and remembers it", () => {
    const onModeChange = vi.fn();
    render(<ThemeSwitch onModeChange={onModeChange} />);
    expect(screen.getByRole("group", { name: "Theme" })).toBeTruthy();
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "System" }).checked).toBe(true);
    fireEvent.click(screen.getByRole("radio", { name: "Dark" }));
    expect(theme()).toBe("dark");
    expect(localStorage.getItem("nexa-theme")).toBe("dark");
    expect(onModeChange).toHaveBeenCalledWith("dark");
  });

  it("is one button that goes round", () => {
    render(<ThemeSwitch variant="toggle" includeSystem={false} />);
    const button = screen.getByRole("button", { name: "Theme: Light" });
    fireEvent.click(button);
    expect(button.getAttribute("aria-label")).toBe("Theme: Dark");
    fireEvent.click(button);
    expect(theme()).toBe("light");
  });

  it("two of them agree, and one for a part of the page keeps to itself", () => {
    const part = document.createElement("div");
    render(
      <>
        <ThemeSwitch variant="toggle" />
        <ThemeSwitch variant="toggle" size="sm" />
        <ThemeSwitch
          variant="toggle"
          target={part}
          storageKey={null}
          defaultMode="dark"
          labels={{ group: "Part" }}
        />
      </>,
    );
    fireEvent.click(screen.getAllByRole("button", { name: "Theme: System" })[0]!);
    expect(screen.getAllByRole("button", { name: "Theme: Dark" })).toHaveLength(2);
    expect(part.getAttribute("data-nexa-theme")).toBe("dark");
    fireEvent.click(screen.getByRole("button", { name: "Part: Dark" }));
    expect(part.getAttribute("data-nexa-theme")).toBe("light");
    expect(theme()).toBe("dark");
  });

  it("has a hook, and renders on a server", () => {
    const { result } = renderHook(() => useTheme());
    expect(result.current).toMatchObject({ mode: "system", theme: "light" });
    act(() => result.current.setMode("dark"));
    expect(result.current).toMatchObject({ mode: "dark", theme: "dark" });
    expect(renderToString(<ThemeSwitch />)).toContain("nexa-theme-switch");
  });
});
