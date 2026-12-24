import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NEXA_TOUR } from "./tour";

@Component({
  imports: [NEXA_TOUR],
  template: `
    <button (click)="open.set(true)">Start</button>
    <input id="search" />
    <nexa-tour [(open)]="open" (finished)="finished = true">
      <ng-template nexaTourStep stepTitle="Welcome">A short tour.</ng-template>
      <ng-template nexaTourStep target="#search" stepTitle="Search">Find anything.</ng-template>
    </nexa-tour>
  `,
})
class Host {
  readonly open = signal(false);
  finished = false;
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const start: HTMLButtonElement = fixture.nativeElement.querySelector("button");
  start.focus();
  start.click();
  await fixture.whenStable();
  const panel = () => document.querySelector<HTMLElement>("[role=dialog]");
  const press = async (selector: string) => {
    panel()!.querySelector<HTMLButtonElement>(selector)!.click();
    await fixture.whenStable();
  };
  const key = async (name: string) => {
    document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true }));
    await fixture.whenStable();
  };
  return { fixture, start, panel, press, key };
}

describe("NexaTour", () => {
  it("goes through its steps in <body>, and gives the focus back", async () => {
    const { fixture, start, panel, press } = await setup();
    expect(document.querySelector(".nexa-tour")!.parentElement).toBe(document.body);
    expect(document.activeElement).toBe(panel());
    expect(panel()!.textContent).toContain("A short tour.");
    expect(panel()!.textContent).toContain("1 of 2");
    expect(panel()!.hasAttribute("data-center")).toBe(true);
    await press(".nexa-tour__footer button");
    expect(panel()!.querySelector("h2")!.textContent).toBe("Search");
    expect(panel()!.hasAttribute("data-center")).toBe(false);
    expect(document.activeElement).toBe(panel());
    await press(".nexa-tour__footer button:last-of-type");
    expect(fixture.componentInstance.finished).toBe(true);
    expect(document.querySelector(".nexa-tour")).toBeNull();
    expect(document.activeElement).toBe(start);
    fixture.destroy();
  });

  it("works with the keyboard, and cleans up", async () => {
    const { fixture, panel, key } = await setup();
    await key("ArrowRight");
    expect(panel()!.textContent).toContain("2 of 2");
    await key("ArrowLeft");
    expect(panel()!.textContent).toContain("1 of 2");
    await key("Escape");
    expect(panel()).toBeNull();
    fixture.componentInstance.open.set(true);
    await fixture.whenStable();
    fixture.destroy();
    expect(document.querySelector(".nexa-tour")).toBeNull();
  });
});
