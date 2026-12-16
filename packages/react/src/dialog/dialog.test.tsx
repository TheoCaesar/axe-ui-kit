import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Input } from "../input/input";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "./dialog";

afterEach(cleanup);

function Basic(props: { onOpenChange?: (open: boolean) => void; closeOnBackdropClick?: boolean }) {
  return (
    <>
      <button type="button">Outside</button>
      <Dialog onOpenChange={props.onOpenChange}>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent closeOnBackdropClick={props.closeOnBackdropClick}>
          <DialogTitle>Edit profile</DialogTitle>
          <DialogDescription>Make changes here.</DialogDescription>
          <DialogBody>
            <Input label="Name" />
          </DialogBody>
          <DialogFooter>
            <DialogClose>Cancel</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

const openDialog = () => {
  const trigger = screen.getByRole("button", { name: "Open" });
  trigger.focus();
  fireEvent.click(trigger);
  return { trigger, dialog: screen.getByRole("dialog") };
};

const pressKey = (key: string, init: KeyboardEventInit = {}) =>
  fireEvent.keyDown(document.activeElement ?? document.body, { key, ...init });

describe("<Dialog>", () => {
  it("opens from the trigger with ARIA wiring", () => {
    render(<Basic />);
    const trigger = screen.getByRole("button", { name: "Open" });
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("dialog")).toBeNull();

    const { dialog } = openDialog();
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(screen.getByRole("dialog", { name: "Edit profile" })).toBe(dialog);
    expect(dialog.getAttribute("aria-describedby")).toBe(screen.getByText("Make changes here.").id);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(trigger.getAttribute("aria-controls")).toBe(dialog.id);
    // Portalled to the body, outside the render container.
    expect(dialog.parentElement?.parentElement).toBe(document.body);
  });

  it("focuses the first field (not the close button), locks scroll, restores both on close", () => {
    render(<Basic />);
    const { trigger } = openDialog();
    expect(document.activeElement).toBe(screen.getByLabelText("Name"));
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.body.style.overflow).toBe("");
    expect(document.activeElement).toBe(trigger);
  });

  it("traps Tab inside the dialog", () => {
    render(<Basic />);
    openDialog();
    const close = screen.getByRole("button", { name: "Close" });
    const cancel = screen.getByRole("button", { name: "Cancel" });

    cancel.focus();
    pressKey("Tab");
    expect(document.activeElement).toBe(close);

    pressKey("Tab", { shiftKey: true });
    expect(document.activeElement).toBe(cancel);
  });

  it("pulls focus back when it escapes", () => {
    render(<Basic />);
    openDialog();
    act(() => screen.getByRole("button", { name: "Outside", hidden: true }).focus());
    expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(true);
  });

  it("closes on Escape and the × button, and reports changes", () => {
    const onOpenChange = vi.fn();
    render(<Basic onOpenChange={onOpenChange} />);
    openDialog();
    pressKey("Escape");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);

    openDialog();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("lets a clearable input inside handle Escape first", () => {
    render(
      <Dialog defaultOpen>
        <DialogContent aria-label="Search">
          <Input aria-label="Query" clearable defaultValue="cats" />
        </DialogContent>
      </Dialog>,
    );
    const input = screen.getByLabelText<HTMLInputElement>("Query");
    input.focus();
    pressKey("Escape");
    expect(input.value).toBe("");
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("closes on backdrop click only when allowed", () => {
    render(<Basic />);
    let { dialog } = openDialog();
    const overlay = () => dialog.parentElement as HTMLElement;

    fireEvent.pointerDown(dialog);
    fireEvent.click(overlay());
    expect(screen.queryByRole("dialog")).not.toBeNull();

    fireEvent.pointerDown(overlay());
    fireEvent.click(overlay());
    expect(screen.queryByRole("dialog")).toBeNull();

    cleanup();
    render(<Basic closeOnBackdropClick={false} />);
    ({ dialog } = openDialog());
    fireEvent.pointerDown(overlay());
    fireEvent.click(overlay());
    expect(screen.queryByRole("dialog")).not.toBeNull();
  });

  it("supports nested dialogs: Escape closes only the top one", () => {
    render(
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogTitle>Outer</DialogTitle>
          <Dialog>
            <DialogTrigger>Open inner</DialogTrigger>
            <DialogContent>
              <DialogTitle>Inner</DialogTitle>
              <DialogClose>Done</DialogClose>
            </DialogContent>
          </Dialog>
        </DialogContent>
      </Dialog>,
    );
    openDialog();
    const innerTrigger = screen.getByRole("button", { name: "Open inner" });
    innerTrigger.focus();
    fireEvent.click(innerTrigger);
    expect(screen.getAllByRole("dialog")).toHaveLength(2);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Done" }));

    pressKey("Escape");
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    expect(screen.getByRole("dialog", { name: "Outer" })).toBeTruthy();
    expect(document.activeElement).toBe(innerTrigger);
    expect(document.body.style.overflow).toBe("hidden");

    pressKey("Escape");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.body.style.overflow).toBe("");
  });

  it("closeAll closes the whole stack and returns focus to the first trigger", async () => {
    const outerChange = vi.fn();
    render(
      <Dialog onOpenChange={outerChange}>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogTitle>Editor</DialogTitle>
          <Dialog>
            <DialogTrigger>Discard…</DialogTrigger>
            <DialogContent role="alertdialog">
              <DialogTitle>Discard changes?</DialogTitle>
              <DialogClose>Keep editing</DialogClose>
              <DialogClose closeAll>Discard</DialogClose>
            </DialogContent>
          </Dialog>
        </DialogContent>
      </Dialog>,
    );
    const { trigger } = openDialog();
    const discard = screen.getByRole("button", { name: "Discard…" });
    discard.focus();
    fireEvent.click(discard);

    // Default: only the child closes.
    fireEvent.click(screen.getByRole("button", { name: "Keep editing" }));
    expect(screen.getByRole("dialog", { name: "Editor" })).toBeTruthy();
    expect(document.activeElement).toBe(discard);

    fireEvent.click(discard);
    fireEvent.click(screen.getByRole("button", { name: "Discard" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(outerChange).toHaveBeenLastCalledWith(false);
    expect(document.body.style.overflow).toBe("");
    await act(async () => {}); // let the focus repair (a microtask) run
    expect(document.activeElement).toBe(trigger);
  });

  it("works controlled, and alertdialog can refuse Escape", () => {
    function Controlled() {
      const [open, setOpen] = useState(true);
      return (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent role="alertdialog" closeOnEscape={false} closeOnBackdropClick={false}>
            <DialogTitle>Delete file?</DialogTitle>
            <DialogClose>Keep</DialogClose>
          </DialogContent>
        </Dialog>
      );
    }
    render(<Controlled />);
    const dialog = screen.getByRole("alertdialog", { name: "Delete file?" });
    expect(dialog).toBeTruthy();
    pressKey("Escape");
    expect(screen.queryByRole("alertdialog")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Keep" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });
});
