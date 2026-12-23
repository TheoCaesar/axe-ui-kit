import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NexaButton } from "../button/button";
import { NexaInput } from "../input/input";
import { NEXA_DIALOG } from "./dialog";

@Component({
  imports: [NEXA_DIALOG, NexaButton, NexaInput],
  template: `
    <button nexaButton [nexaDialogTrigger]="dlg">Open</button>
    <nexa-dialog #dlg [(open)]="open" [closeOnBackdropClick]="backdrop()" (closed)="results.push($event)">
      <h2 nexaDialogTitle>Edit profile</h2>
      <p nexaDialogDescription>Make changes here.</p>
      <div nexaDialogBody>
        <nexa-input label="Name" />
        <button nexaButton [nexaDialogTrigger]="inner">Open inner</button>
        <nexa-dialog #inner dialogRole="alertdialog">
          <h2 nexaDialogTitle>Inner</h2>
          <button nexaButton nexaDialogClose="done">Done</button>
          <button nexaButton nexaDialogClose="discard" closeAll>Discard all</button>
        </nexa-dialog>
      </div>
      <div nexaDialogFooter>
        <button nexaButton nexaDialogClose="cancel">Cancel</button>
      </div>
    </nexa-dialog>
  `,
})
class Host {
  readonly open = signal(false);
  readonly backdrop = signal(true);
  readonly results: unknown[] = [];
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const root: HTMLElement = fixture.nativeElement;
  const trigger = root.querySelector<HTMLButtonElement>("button")!;
  const settle = () => fixture.whenStable();
  const openDialog = async () => {
    trigger.focus();
    trigger.click();
    await settle();
    return document.querySelector<HTMLElement>("[role=dialog]")!;
  };
  return { fixture, root, trigger, settle, openDialog };
}

const button = (name: string) =>
  [...document.querySelectorAll<HTMLButtonElement>("button")].find(
    (b) => b.textContent?.trim() === name || b.getAttribute("aria-label") === name,
  )!;

const press = (key: string, init: KeyboardEventInit = {}) =>
  (document.activeElement ?? document.body).dispatchEvent(
    new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }),
  );

describe("NexaDialog", () => {
  afterEach(() => {
    document.body.style.overflow = "";
  });

  it("opens from the trigger, is portalled to body and wired with ARIA", async () => {
    const { trigger, openDialog } = await setup();
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    const dialog = await openDialog();
    expect(dialog).not.toBeNull();
    expect(dialog.parentElement?.parentElement).toBe(document.body);
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(document.getElementById(dialog.getAttribute("aria-labelledby")!)?.textContent).toBe(
      "Edit profile",
    );
    expect(document.getElementById(dialog.getAttribute("aria-describedby")!)?.textContent).toBe(
      "Make changes here.",
    );
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(trigger.getAttribute("aria-controls")).toBe(dialog.id);
  });

  it("focuses the first field, locks scroll, restores both on close and emits the result", async () => {
    const { fixture, trigger, openDialog, settle } = await setup();
    await openDialog();
    expect(document.activeElement).toBe(document.querySelector("nexa-input input"));
    expect(document.body.style.overflow).toBe("hidden");

    button("Cancel").click();
    await settle();
    expect(document.querySelector("[role=dialog]")).toBeNull();
    expect(document.body.style.overflow).toBe("");
    expect(document.activeElement).toBe(trigger);
    expect(fixture.componentInstance.open()).toBe(false);
    expect(fixture.componentInstance.results).toEqual(["cancel"]);
  });

  it("traps Tab", async () => {
    const { openDialog } = await setup();
    await openDialog();
    button("Cancel").focus();
    press("Tab");
    expect(document.activeElement).toBe(button("Close"));
    press("Tab", { shiftKey: true });
    expect(document.activeElement).toBe(button("Cancel"));
  });

  it("closes on Escape and on backdrop click (when allowed)", async () => {
    const { fixture, openDialog, settle } = await setup();
    await openDialog();
    press("Escape");
    await settle();
    expect(document.querySelector("[role=dialog]")).toBeNull();

    let dialog = await openDialog();
    dialog.parentElement!.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    dialog.parentElement!.click();
    await settle();
    expect(document.querySelector("[role=dialog]")).toBeNull();

    fixture.componentInstance.backdrop.set(false);
    dialog = await openDialog();
    dialog.parentElement!.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    dialog.parentElement!.click();
    await settle();
    expect(document.querySelector("[role=dialog]")).not.toBeNull();
  });

  it("supports nested dialogs: Escape closes only the top one", async () => {
    const { openDialog, settle } = await setup();
    await openDialog();
    const innerTrigger = button("Open inner");
    innerTrigger.focus();
    innerTrigger.click();
    await settle();
    expect(document.querySelector("[role=alertdialog]")).not.toBeNull();
    expect(document.activeElement).toBe(button("Done"));

    press("Escape");
    await settle();
    expect(document.querySelector("[role=alertdialog]")).toBeNull();
    expect(document.querySelector("[role=dialog]")).not.toBeNull();
    expect(document.activeElement).toBe(innerTrigger);
    expect(document.body.style.overflow).toBe("hidden");

    press("Escape");
    await settle();
    expect(document.querySelector("[role=dialog]")).toBeNull();
    expect(document.body.style.overflow).toBe("");
  });

  it("closeAll closes the whole stack, emits the result and restores focus to the first trigger", async () => {
    const { fixture, trigger, openDialog, settle } = await setup();
    await openDialog();
    const innerTrigger = button("Open inner");
    innerTrigger.focus();
    innerTrigger.click();
    await settle();

    button("Discard all").click();
    await settle();
    await Promise.resolve(); // the focus repair runs in a microtask
    expect(document.querySelector("[role=dialog],[role=alertdialog]")).toBeNull();
    expect(fixture.componentInstance.open()).toBe(false);
    expect(fixture.componentInstance.results).toEqual(["discard"]);
    expect(document.body.style.overflow).toBe("");
    expect(document.activeElement).toBe(trigger);
  });

  it("cleans up when destroyed while open", async () => {
    const { fixture, openDialog } = await setup();
    await openDialog();
    fixture.destroy();
    expect(document.querySelector("[role=dialog]")).toBeNull();
    expect(document.body.style.overflow).toBe("");
  });

  it("opens from [(open)]", async () => {
    const { fixture, settle } = await setup();
    fixture.componentInstance.open.set(true);
    await settle();
    expect(document.querySelector("[role=dialog]")).not.toBeNull();
    fixture.componentInstance.open.set(false);
    await settle();
    expect(document.querySelector("[role=dialog]")).toBeNull();
  });
});
