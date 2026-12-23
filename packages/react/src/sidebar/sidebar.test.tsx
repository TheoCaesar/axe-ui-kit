import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarItem,
  SidebarLayout,
  SidebarMain,
  SidebarSubmenu,
  SidebarTrigger,
  type SidebarLayoutProps,
} from "./sidebar";

/** jsdom has no layout: this one tells the width when the test says so. */
let resize: (width: number) => void = () => {};
class FakeResizeObserver {
  constructor(callback: (entries: Array<{ contentRect: { width: number } }>) => void) {
    resize = (width) => act(() => callback([{ contentRect: { width } }]));
  }
  observe() {}
  disconnect() {}
}
vi.stubGlobal("ResizeObserver", FakeResizeObserver);
afterEach(cleanup);

function App(props: SidebarLayoutProps) {
  return (
    <SidebarLayout {...props}>
      <Sidebar label="Menu">
        <SidebarContent aria-label="Main">
          <SidebarGroup label="Shop" collapsible>
            <SidebarItem href="#home" icon={<i />} badge={3} active>
              Home
            </SidebarItem>
            <SidebarItem asChild icon={<i />}>
              <a href="#router">Router</a>
            </SidebarItem>
            <SidebarSubmenu label="Products" icon={<i />}>
              <SidebarItem href="#all">All</SidebarItem>
            </SidebarSubmenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarMain>
        <SidebarTrigger />
      </SidebarMain>
    </SidebarLayout>
  );
}

describe("<Sidebar>", () => {
  it("has rows, groups and rows inside rows", () => {
    render(<App />);
    const home = screen.getByRole("link", { name: /Home/ });
    expect(home.getAttribute("aria-current")).toBe("page");
    expect(home.querySelector(".nexa-sidebar__badge")?.textContent).toBe("3");
    expect(screen.getByRole("link", { name: "Router" }).querySelector(".nexa-sidebar__icon i")).toBeTruthy();

    const products = screen.getByRole("button", { name: "Products" });
    expect(screen.queryByRole("link", { name: "All" })).toBeNull();
    fireEvent.click(products);
    expect(products.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("link", { name: "All" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Shop" }));
    expect(screen.queryByRole("link", { name: /Home/ })).toBeNull();
  });

  it("collapses to icons with the trigger and with Ctrl+B", () => {
    const onCollapsedChange = vi.fn();
    const { container } = render(<App onCollapsedChange={onCollapsedChange} />);
    const layer = container.querySelector(".nexa-sidebar-layer")!;
    fireEvent.click(screen.getByRole("button", { name: "Close sidebar" }));
    expect(layer.className).toContain("nexa-sidebar-layer--icons");
    expect(screen.getByRole("button", { name: "Open sidebar" }).getAttribute("aria-expanded")).toBe("false");
    fireEvent.keyDown(document.body, { key: "b", ctrlKey: true });
    expect(onCollapsedChange.mock.calls).toEqual([[true], [false]]);
  });

  it("makes room for the rows inside a row", () => {
    const { container } = render(<App defaultCollapsed />);
    fireEvent.click(screen.getByRole("button", { name: "Products" }));
    expect(container.querySelector(".nexa-sidebar-layer--icons")).toBeNull();
    expect(screen.getByRole("link", { name: "All" })).toBeTruthy();
  });

  it("shows the text of an icon on hover", () => {
    render(<App defaultCollapsed />);
    const home = screen.getByRole("link", { name: /Home/ });
    fireEvent.pointerOver(home);
    expect(home.hasAttribute("data-tip")).toBe(true);
    fireEvent.pointerOver(screen.getByRole("navigation"));
    expect(home.hasAttribute("data-tip")).toBe(false);
  });

  it("is a dialog over the content on a narrow layout", () => {
    const { container } = render(<App />);
    resize(400);
    const layer = container.querySelector(".nexa-sidebar-layer")!;
    expect(layer.className).toContain("nexa-sidebar-layer--over");
    const trigger = container.querySelector<HTMLElement>(".nexa-sidebar-trigger")!;
    act(() => trigger.focus());
    fireEvent.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Menu" });
    expect(document.activeElement).toBe(dialog);
    expect(document.body.style.overflow).toBe("hidden");

    // Tab stays inside.
    fireEvent.keyDown(dialog, { key: "Tab", shiftKey: true });
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.activeElement).not.toBe(dialog);

    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(trigger);
    expect(document.body.style.overflow).toBe("");

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("link", { name: /Home/ }));
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(trigger);
    fireEvent.click(layer);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
