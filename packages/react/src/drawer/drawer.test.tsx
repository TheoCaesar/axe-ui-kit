import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
  type DrawerContentProps,
} from "./drawer";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const setup = (props: DrawerContentProps = {}) => {
  render(
    <Drawer>
      <DrawerTrigger>Cart</DrawerTrigger>
      <DrawerContent {...props}>
        <DrawerTitle>Your cart</DrawerTitle>
        <DrawerBody>Empty</DrawerBody>
        <DrawerClose>Done</DrawerClose>
      </DrawerContent>
    </Drawer>,
  );
  const trigger = screen.getByRole("button", { name: "Cart" });
  trigger.focus();
  fireEvent.click(trigger);
  return { trigger, drawer: screen.getByRole("dialog", { name: "Your cart" }) };
};

describe("<Drawer>", () => {
  it("is a modal dialog on the chosen side", () => {
    const { trigger, drawer } = setup({ placement: "start", size: "lg" });
    expect(drawer.getAttribute("aria-modal")).toBe("true");
    expect(drawer.className).toContain("nexa-drawer--left nexa-drawer--lg");
    expect(document.body.style.overflow).toBe("hidden");
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.body.style.overflow).toBe("");
    expect(document.activeElement).toBe(trigger);
  });

  it("closes after a swipe towards its edge, but not after a short one", () => {
    const { drawer } = setup();
    Object.defineProperty(drawer, "offsetWidth", { value: 400 });
    const now = vi.spyOn(Date, "now").mockReturnValue(0);
    const swipe = (to: number) => {
      const base = { pointerId: 1, isPrimary: true, pointerType: "touch", clientY: 0 };
      now.mockReturnValue(0);
      fireEvent.pointerDown(drawer, { ...base, clientX: 100 });
      fireEvent.pointerMove(drawer, { ...base, clientX: to });
      now.mockReturnValue(1000);
      fireEvent.pointerUp(drawer, { ...base, clientX: to });
    };
    swipe(150);
    expect(screen.queryByRole("dialog")).not.toBeNull();
    swipe(300);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("stays until its exit animation has ended, but is no longer a dialog for the page", () => {
    const { trigger, drawer } = setup();
    const real = window.getComputedStyle.bind(window);
    vi.spyOn(window, "getComputedStyle").mockImplementation((el, pseudo) => {
      const style = real(el, pseudo);
      Object.defineProperty(style, "animationName", { value: "nexa-drawer-fade-out", configurable: true });
      return style;
    });
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    const overlay = drawer.parentElement!;
    expect(overlay.isConnected).toBe(true);
    expect(overlay.className).toContain("nexa-drawer-overlay--closing");
    expect(overlay.hasAttribute("inert")).toBe(true);
    expect(document.activeElement).toBe(trigger);
    expect(document.body.style.overflow).toBe("");
    fireEvent.animationEnd(overlay);
    expect(overlay.isConnected).toBe(false);
  });
});
