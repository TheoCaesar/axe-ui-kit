import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "../dialog/dialog";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  type PopoverContentProps,
} from "./popover";

afterEach(cleanup);

function Basic({ onOpenChange, ...props }: PopoverContentProps & { onOpenChange?: (open: boolean) => void }) {
  return (
    <>
      <Popover onOpenChange={onOpenChange}>
        <PopoverTrigger>Filters</PopoverTrigger>
        <PopoverContent {...props}>
          <PopoverTitle>Filter orders</PopoverTitle>
          <PopoverDescription>Narrow it down.</PopoverDescription>
          <input aria-label="Customer" />
          <PopoverClose>Apply</PopoverClose>
        </PopoverContent>
      </Popover>
      <button>After</button>
    </>
  );
}
const button = (name: string) => screen.getByRole("button", { name });
const open = (name = "Filters") => {
  button(name).focus();
  fireEvent.click(button(name));
};
const press = (key: string, init = {}) => fireEvent.keyDown(document.activeElement!, { key, ...init });

describe("<Popover>", () => {
  it("opens with ARIA wiring, moves focus in, and gives it back on close", () => {
    const onOpenChange = vi.fn();
    render(<Basic onOpenChange={onOpenChange} />);
    expect(button("Filters").getAttribute("aria-expanded")).toBe("false");
    open();
    const panel = screen.getByRole("dialog", { name: "Filter orders" });
    expect(panel.getAttribute("aria-modal")).toBeNull();
    expect(panel.getAttribute("aria-describedby")).toBe(screen.getByText("Narrow it down.").id);
    expect(button("Filters").getAttribute("aria-controls")).toBe(panel.id);
    expect(document.activeElement).toBe(screen.getByLabelText("Customer"));

    fireEvent.click(button("Apply"));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(button("Filters"));
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("is named after its trigger when it has no title", () => {
    render(
      <Popover>
        <PopoverTrigger id="mine">Info</PopoverTrigger>
        <PopoverContent>Text</PopoverContent>
      </Popover>,
    );
    open("Info");
    expect(screen.getByRole("dialog", { name: "Info" })).toBe(document.activeElement);
  });

  it("closes on Escape and outside press, unless turned off", () => {
    const { rerender } = render(<Basic />);
    open();
    press("Escape");
    expect(screen.queryByRole("dialog")).toBeNull();
    open();
    fireEvent.pointerDown(screen.getByRole("dialog"));
    expect(screen.queryByRole("dialog")).not.toBeNull();
    fireEvent.pointerDown(button("After"));
    expect(screen.queryByRole("dialog")).toBeNull();

    rerender(<Basic closeOnEscape={false} closeOnOutsidePress={false} />);
    open();
    press("Escape");
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("dialog")).not.toBeNull();
  });

  it("Tab past the end continues after the trigger; Shift+Tab goes back to it", () => {
    render(<Basic />);
    open();
    button("Apply").focus();
    press("Tab");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(button("After"));

    open();
    press("Tab", { shiftKey: true });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(button("Filters"));
  });

  it("keeps Tab inside when modal", () => {
    render(<Basic modal />);
    open();
    button("Apply").focus();
    press("Tab");
    expect(document.activeElement).toBe(screen.getByLabelText("Customer"));
    expect(screen.getByRole("dialog").getAttribute("aria-modal")).toBe("true");
  });

  it("inside a dialog, Escape and backdrop presses close only the popover", async () => {
    render(
      <Dialog>
        <DialogTrigger>Open dialog</DialogTrigger>
        <DialogContent>
          <DialogTitle>Order</DialogTitle>
          <Basic />
        </DialogContent>
      </Dialog>,
    );
    fireEvent.click(button("Open dialog"));
    open();
    // The dialog lets focus stay in the popover, which is outside its panel.
    expect(document.activeElement).toBe(screen.getByLabelText("Customer"));
    press("Escape");
    expect(screen.queryByRole("dialog", { name: "Filter orders" })).toBeNull();
    const dialog = screen.getByRole("dialog", { name: "Order" });

    open();
    fireEvent.pointerDown(dialog.parentElement!);
    fireEvent.click(dialog.parentElement!);
    expect(screen.queryByRole("dialog", { name: "Filter orders" })).toBeNull();
    expect(screen.queryByRole("dialog", { name: "Order" })).not.toBeNull();
    await act(async () => {});
    press("Escape");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("hover mode opens on hover without taking focus", () => {
    vi.useFakeTimers();
    render(
      <Popover triggerMode="hover">
        <PopoverTrigger asChild>
          <a href="#ada">@ada</a>
        </PopoverTrigger>
        <PopoverContent>Card</PopoverContent>
      </Popover>,
    );
    const link = screen.getByRole("link");
    expect(link.getAttribute("aria-haspopup")).toBe("dialog");
    fireEvent.pointerEnter(link, { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(300));
    expect(screen.queryByRole("dialog")).not.toBeNull();
    expect(document.activeElement).toBe(document.body);
    fireEvent.pointerLeave(link, { pointerType: "mouse" });
    act(() => vi.advanceTimersByTime(200));
    expect(screen.queryByRole("dialog")).toBeNull();
    // Giving the link focus here would open the card again.
    expect(document.activeElement).toBe(document.body);
    vi.useRealTimers();
  });

  it("hover mode gives focus back after Escape without opening again", () => {
    render(
      <Popover triggerMode="hover">
        <PopoverTrigger>Ada</PopoverTrigger>
        <PopoverContent>
          <button>Follow</button>
        </PopoverContent>
      </Popover>,
    );
    const trigger = screen.getByRole("button", { name: "Ada" });
    act(() => trigger.focus());
    expect(screen.queryByRole("dialog")).not.toBeNull();
    const follow = screen.getByRole("button", { name: "Follow" });
    act(() => follow.focus());
    fireEvent.keyDown(follow, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
});
