import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CommandMenu, CommandPalette } from "./command-palette";

afterEach(cleanup);
const run = vi.fn();
const items = [
  { value: "new", label: "New file", group: "File", shortcut: "mod+n", onSelect: run },
  { value: "open", label: "Open file", group: "File" },
  { value: "off", label: "Off", group: "File", disabled: true },
  { value: "docs", label: "Docs", href: "#docs" },
  {
    value: "theme",
    label: "Theme",
    items: [
      { value: "light", label: "Light" },
      { value: "dark", label: "Dark" },
    ],
  },
];
const activeText = () =>
  document.getElementById(screen.getByRole("combobox").getAttribute("aria-activedescendant")!)?.textContent;
const key = (name: string) => fireEvent.keyDown(screen.getByRole("combobox"), { key: name });
const type = (value: string) => fireEvent.change(screen.getByRole("combobox"), { target: { value } });

describe("<CommandMenu>", () => {
  it("moves with the arrows, skips disabled items and runs with Enter", () => {
    const onSelect = vi.fn();
    render(<CommandMenu items={items} onSelect={onSelect} />);
    expect(activeText()).toContain("New file");
    key("ArrowDown");
    key("ArrowDown");
    expect(activeText()).toBe("Docs");
    key("ArrowUp");
    key("ArrowUp");
    key("Enter");
    expect(run).toHaveBeenCalledOnce();
    expect(onSelect.mock.calls[0]?.[0]).toBe(items[0]);
    fireEvent.click(screen.getByRole("option", { name: "Off" }));
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it("searches, marks the match and says when nothing fits", () => {
    render(<CommandMenu items={items} />);
    type("open");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(document.querySelector("mark")?.textContent).toBe("Open");
    type("zzz");
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    expect(screen.getByRole("status").textContent).toBe("Nothing found");
    expect(screen.getByRole("combobox").hasAttribute("aria-activedescendant")).toBe(false);
  });

  it("opens a sub page and goes back with Backspace", () => {
    render(<CommandMenu items={items} />);
    type("theme");
    key("Enter");
    expect(screen.getAllByRole("option").map((el) => el.textContent)).toEqual(["Light", "Dark"]);
    expect(screen.getByRole("button", { name: "Back: Theme" })).toBeTruthy();
    key("Backspace");
    expect(activeText()).toBe("Theme");
    expect(screen.getAllByRole("option")).toHaveLength(5);
  });

  it("makes links of items with an address", () => {
    const onSelect = vi.fn();
    render(<CommandMenu items={items} onSelect={onSelect} />);
    const docs = screen.getByRole("option", { name: "Docs" });
    expect(docs.getAttribute("href")).toBe("#docs");
    fireEvent.click(docs, { ctrlKey: true });
    expect(onSelect).not.toHaveBeenCalled();
  });
});

describe("<CommandPalette>", () => {
  it("opens and closes with Ctrl+K, and closes after a choice", () => {
    const onOpenChange = vi.fn();
    render(<CommandPalette items={items} onOpenChange={onOpenChange} />);
    const press = () =>
      fireEvent.keyDown(document.activeElement ?? document.body, { key: "k", ctrlKey: true });
    expect(screen.queryByRole("dialog")).toBeNull();
    press();
    expect(screen.getByRole("dialog", { name: "Command palette" })).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole("combobox"));
    press();
    expect(screen.queryByRole("dialog")).toBeNull();
    press();
    key("Enter");
    expect(screen.queryByRole("dialog")).toBeNull();
    press();
    key("Escape");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("stays open for an item that says so", () => {
    render(<CommandPalette defaultOpen items={[{ value: "a", label: "Again", keepOpen: true }]} />);
    key("Enter");
    expect(screen.getByRole("dialog")).toBeTruthy();
  });
});
