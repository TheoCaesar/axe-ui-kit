import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import type { DrawerPlacement } from "@nexa-ui/core";
import { NEXA_DIALOG } from "../dialog/dialog";
import { NEXA_DRAWER } from "./drawer";

@Component({
  imports: [NEXA_DRAWER, NEXA_DIALOG],
  template: `
    <button [nexaDrawerTrigger]="cart">Cart</button>
    <nexa-drawer #cart [placement]="placement()" size="lg" (closed)="log.push($event)">
      <h2 nexaDrawerTitle>Your cart</h2>
      <button nexaDrawerClose="paid">Pay</button>
      <button [nexaDialogTrigger]="confirm">Clear</button>
      <nexa-dialog #confirm>
        <h2 nexaDialogTitle>Sure?</h2>
        <button nexaDialogClose="cleared" closeAll>Yes</button>
      </nexa-dialog>
    </nexa-drawer>
  `,
})
class Host {
  readonly placement = signal<DrawerPlacement>("start");
  readonly log: unknown[] = [];
}

const button = (name: string) =>
  [...document.querySelectorAll("button")].find((b) => b.textContent?.trim() === name)!;
const drawer = () => document.querySelector<HTMLElement>(".nexa-drawer");

async function setup() {
  const fixture = TestBed.createComponent(Host);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const click = async (name: string) => {
    button(name).focus();
    button(name).click();
    await fixture.whenStable();
  };
  await click("Cart");
  return { fixture, host: fixture.componentInstance, click };
}

describe("NexaDrawer", () => {
  it("is a modal dialog on the chosen side and emits its result", async () => {
    const { host, click } = await setup();
    const panel = drawer()!;
    expect(panel.getAttribute("role")).toBe("dialog");
    expect(document.getElementById(panel.getAttribute("aria-labelledby")!)?.textContent).toBe("Your cart");
    expect(panel.classList.contains("nexa-drawer--left")).toBe(true);
    expect(panel.classList.contains("nexa-drawer--lg")).toBe(true);
    expect(document.body.style.overflow).toBe("hidden");
    await click("Pay");
    expect(drawer()).toBeNull();
    expect(document.body.style.overflow).toBe("");
    expect(host.log).toEqual(["paid"]);
    expect(document.activeElement).toBe(button("Cart"));
  });

  it("closes together with a dialog nested in it", async () => {
    const { host, click } = await setup();
    await click("Clear");
    await click("Yes");
    expect(document.querySelector("[role=dialog]")).toBeNull();
    expect(host.log).toEqual(["cleared"]);
  });

  it("is removed when its component is destroyed while open", async () => {
    const { fixture } = await setup();
    fixture.destroy();
    expect(drawer()).toBeNull();
    expect(document.body.style.overflow).toBe("");
  });
});
