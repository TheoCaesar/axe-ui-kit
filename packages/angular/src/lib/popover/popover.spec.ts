import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { AXE_DIALOG } from "../dialog/dialog";
import { AXE_POPOVER } from "./popover";

@Component({
  imports: [AXE_POPOVER, AXE_DIALOG],
  template: `
    <button [axeDialogTrigger]="dlg">Dialog</button>
    <button [axePopoverTrigger]="pop">Filters</button>
    <axe-popover #pop [(open)]="open" [modal]="modal()">
      <h2 axePopoverTitle>Filter orders</h2>
      <p axePopoverDescription>Narrow it down.</p>
      <input aria-label="Customer" />
      <button axePopoverClose>Apply</button>
    </axe-popover>
    <button>After</button>
    <button [axePopoverTrigger]="card">Ada</button>
    <axe-popover #card triggerMode="hover"><button>Follow</button></axe-popover>
    <axe-dialog #dlg>
      <h2 axeDialogTitle>Order</h2>
      <button [axePopoverTrigger]="inner">Help</button>
      <axe-popover #inner><button>Inside</button></axe-popover>
    </axe-dialog>
  `,
})
class Host {
  readonly open = signal(false);
  readonly modal = signal(false);
}

const button = (name: string) =>
  [...document.querySelectorAll("button")].find((b) => b.textContent?.trim() === name)!;
const popover = () => document.querySelector<HTMLElement>(".axe-popover");

async function setup() {
  const fixture = TestBed.createComponent(Host);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const click = async (name: string) => {
    button(name).focus();
    button(name).click();
    await fixture.whenStable();
  };
  const press = async (key: string, init: KeyboardEventInit = {}) => {
    document.activeElement!.dispatchEvent(
      new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }),
    );
    await fixture.whenStable();
  };
  const pressOn = async (el: Element) => {
    el.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    (el as HTMLElement).click();
    await fixture.whenStable();
  };
  return { fixture, click, press, pressOn };
}

describe("AxePopover", () => {
  it("opens in <body> with ARIA wiring, moves focus in and gives it back", async () => {
    const { fixture, click } = await setup();
    await click("Filters");
    const panel = popover()!;
    expect(panel.parentElement).toBe(document.body);
    expect(document.getElementById(panel.getAttribute("aria-labelledby")!)?.textContent).toBe(
      "Filter orders",
    );
    expect(button("Filters").getAttribute("aria-controls")).toBe(panel.id);
    expect(document.activeElement).toBe(panel.querySelector("input"));
    await click("Apply");
    expect(popover()).toBeNull();
    expect(fixture.componentInstance.open()).toBe(false);
    expect(document.activeElement).toBe(button("Filters"));
  });

  it("closes on Escape and outside press", async () => {
    const { click, press, pressOn } = await setup();
    await click("Filters");
    await press("Escape");
    expect(popover()).toBeNull();
    await click("Filters");
    await pressOn(button("After"));
    expect(popover()).toBeNull();
  });

  it("Tab leaves it and continues after the trigger, or stays inside when modal", async () => {
    const { fixture, click, press } = await setup();
    await click("Filters");
    button("Apply").focus();
    await press("Tab");
    expect(popover()).toBeNull();
    expect(document.activeElement).toBe(button("After"));

    fixture.componentInstance.modal.set(true);
    await click("Filters");
    button("Apply").focus();
    await press("Tab");
    expect(document.activeElement).toBe(popover()!.querySelector("input"));
  });

  it("inside a dialog, Escape and backdrop presses close only the popover", async () => {
    const { click, press, pressOn } = await setup();
    await click("Dialog");
    const overlay = document.querySelector(".axe-dialog-overlay")!;
    await click("Help");
    expect(popover()!.getAttribute("aria-labelledby")).toBe(button("Help").id);
    expect(document.activeElement).toBe(button("Inside"));
    await press("Escape");
    expect(popover()).toBeNull();
    expect(overlay.isConnected).toBe(true);
    await click("Help");
    await pressOn(overlay);
    expect(popover()).toBeNull();
    expect(overlay.isConnected).toBe(true);
    await press("Escape");
    expect(overlay.isConnected).toBe(false);
  });

  it("hover mode gives focus back after Escape without opening again", async () => {
    const { fixture, press } = await setup();
    button("Ada").focus();
    await fixture.whenStable();
    expect(popover()).not.toBeNull();
    button("Follow").focus();
    await press("Escape");
    expect(popover()).toBeNull();
    expect(document.activeElement).toBe(button("Ada"));
  });

  it("is removed when its component is destroyed while open", async () => {
    const { fixture, click } = await setup();
    await click("Filters");
    fixture.destroy();
    expect(popover()).toBeNull();
  });
});
