import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ContextMenuTrigger,
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "./menu";

afterEach(cleanup);

const onEdit = vi.fn();
const onArchive = vi.fn();
function Basic() {
  return (
    <>
      <Menu>
        <MenuTrigger>Actions</MenuTrigger>
        <MenuContent>
          <MenuItem onClick={onEdit} shortcut="Ctrl+E">
            Edit
          </MenuItem>
          <MenuItem disabled onClick={onArchive}>
            Archive
          </MenuItem>
          <MenuSub>
            <MenuSubTrigger>Share</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem>Email</MenuItem>
              <MenuItem>Link</MenuItem>
            </MenuSubContent>
          </MenuSub>
          <MenuItem href="/help">Help</MenuItem>
        </MenuContent>
      </Menu>
      <button>After</button>
    </>
  );
}
const trigger = () => screen.getByRole("button", { name: "Actions" });
const item = (name: string) => screen.getByRole("menuitem", { name: new RegExp(`^${name}`) });
const press = (key: string, init = {}) => fireEvent.keyDown(document.activeElement!, { key, ...init });
const openWithKeyboard = () => {
  trigger().focus();
  press("ArrowDown");
};
const menus = () => screen.queryAllByRole("menu").length;

describe("<Menu>", () => {
  it("opens from the trigger with ARIA wiring", () => {
    render(<Basic />);
    expect(trigger().getAttribute("aria-haspopup")).toBe("menu");
    trigger().focus();
    fireEvent.click(trigger(), { detail: 1 });
    const menu = screen.getByRole("menu", { name: "Actions" });
    expect(document.activeElement).toBe(menu); // the mouse opened it: nothing highlighted yet
    expect(trigger().getAttribute("aria-controls")).toBe(menu.id);
    press("ArrowDown");
    expect(document.activeElement).toBe(item("Edit"));
    fireEvent.click(trigger(), { detail: 1 });
    expect(menus()).toBe(0);
  });

  it("moves with arrows, Home, End and letters, skipping disabled items", () => {
    render(<Basic />);
    openWithKeyboard();
    expect(document.activeElement).toBe(item("Edit"));
    press("ArrowDown");
    expect(document.activeElement).toBe(item("Share"));
    press("End");
    expect(document.activeElement).toBe(item("Help"));
    press("ArrowDown");
    expect(document.activeElement).toBe(item("Edit"));
    press("s");
    expect(document.activeElement).toBe(item("Share"));
  });

  it("runs the action, closes and returns focus; disabled items do nothing", () => {
    render(<Basic />);
    openWithKeyboard();
    fireEvent.click(item("Archive"));
    expect(onArchive).not.toHaveBeenCalled();
    expect(menus()).toBe(1);
    fireEvent.click(item("Edit"));
    expect(onEdit).toHaveBeenCalledOnce();
    expect(menus()).toBe(0);
    expect(document.activeElement).toBe(trigger());
  });

  it("closes on Escape, outside press and Tab (which moves on)", () => {
    render(<Basic />);
    openWithKeyboard();
    press("Escape");
    expect(menus()).toBe(0);
    expect(document.activeElement).toBe(trigger());
    openWithKeyboard();
    fireEvent.pointerDown(document.body);
    expect(menus()).toBe(0);
    openWithKeyboard();
    press("Tab");
    expect(menus()).toBe(0);
    expect(document.activeElement).toBe(screen.getByText("After"));
  });

  it("opens and closes submenus with the arrow keys, one level at a time", () => {
    render(<Basic />);
    openWithKeyboard();
    press("ArrowDown");
    press("ArrowRight");
    expect(menus()).toBe(2);
    expect(screen.getByRole("menu", { name: "Share" })).toBeTruthy();
    expect(document.activeElement).toBe(item("Email"));
    press("ArrowLeft");
    expect(menus()).toBe(1);
    expect(document.activeElement).toBe(item("Share"));
    press("ArrowRight");
    press("Escape");
    expect(menus()).toBe(1);
    press("ArrowRight");
    fireEvent.click(item("Link"));
    expect(menus()).toBe(0);
    expect(document.activeElement).toBe(trigger());
  });

  it("opens a submenu on hover, keeps it when the pointer is in it, closes it from a sibling", () => {
    vi.useFakeTimers();
    render(<Basic />);
    openWithKeyboard();
    const move = (el: Element) => fireEvent.pointerMove(el, { pointerType: "mouse", clientX: 5, clientY: 5 });
    move(item("Share"));
    act(() => vi.advanceTimersByTime(120));
    expect(menus()).toBe(2);
    expect(document.activeElement).toBe(item("Share"));
    fireEvent.pointerDown(item("Email"));
    move(item("Email"));
    expect(menus()).toBe(2);
    move(item("Edit"));
    act(() => vi.advanceTimersByTime(300));
    expect(menus()).toBe(1);
    expect(document.activeElement).toBe(item("Edit"));
    vi.useRealTimers();
  });

  it("has checkbox and radio items that keep the menu open", () => {
    const onSort = vi.fn();
    render(
      <Menu defaultOpen>
        <MenuTrigger>View</MenuTrigger>
        <MenuContent>
          <MenuCheckboxItem>Grid</MenuCheckboxItem>
          <MenuRadioGroup label="Sort" defaultValue="name" onValueChange={onSort}>
            <MenuRadioItem value="name">Name</MenuRadioItem>
            <MenuRadioItem value="date">Date</MenuRadioItem>
          </MenuRadioGroup>
        </MenuContent>
      </Menu>,
    );
    const grid = screen.getByRole("menuitemcheckbox", { name: "Grid" });
    fireEvent.click(grid);
    expect(grid.getAttribute("aria-checked")).toBe("true");
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Date" }));
    expect(onSort).toHaveBeenCalledWith("date");
    expect(screen.getByRole("menuitemradio", { name: "Name" }).getAttribute("aria-checked")).toBe("false");
    expect(screen.getByRole("group", { name: "Sort" })).toBeTruthy();
    expect(menus()).toBe(1);
  });

  it("opens as a context menu", () => {
    render(
      <Menu>
        <ContextMenuTrigger>Area</ContextMenuTrigger>
        <MenuContent aria-label="Canvas">
          <MenuItem>Paste</MenuItem>
        </MenuContent>
      </Menu>,
    );
    const shown = fireEvent.contextMenu(screen.getByText("Area"), { button: 2, clientX: 40, clientY: 30 });
    expect(shown).toBe(false); // the browser's own menu is suppressed
    expect(screen.getByRole("menu", { name: "Canvas" })).toBeTruthy();
  });
});
