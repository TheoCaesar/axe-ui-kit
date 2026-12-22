import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { AXE_STEPPER } from "./stepper";

@Component({
  imports: [AXE_STEPPER],
  template: `
    <axe-stepper [(value)]="step" [clickable]="clickable()">
      <ol axeStepperList aria-label="Checkout">
        <li axeStep label="Address"></li>
        <li axeStep label="Payment" optional><i axeStepIcon>P</i>Inline</li>
        <li axeStep label="Review" error></li>
      </ol>
      <div [axeStepperPanel]="0">A</div>
      <div [axeStepperPanel]="1">B</div>
      <div axeStepperPanel="complete">Done</div>
      <button axeStepperPrevious>Back</button>
      <button axeStepperNext>Next</button>
    </axe-stepper>
  `,
})
class Host {
  readonly step = signal(0);
  readonly clickable = signal(false);
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const root: HTMLElement = fixture.nativeElement;
  const back = root.querySelector<HTMLButtonElement>("[axeStepperPrevious]")!;
  const next = root.querySelector<HTMLButtonElement>("[axeStepperNext]")!;
  const click = async (el: HTMLElement) => {
    el.click();
    await fixture.whenStable();
  };
  const panel = () => root.querySelector(".axe-stepper__panel:not([hidden])")?.textContent;
  const current = () => root.querySelector("[aria-current=step] .axe-stepper__label")?.textContent;
  return { fixture, host: fixture.componentInstance, root, back, next, click, panel, current };
}

describe("AxeStepper", () => {
  it("walks through the steps to the end", async () => {
    const { host, root, back, next, click, panel, current } = await setup();
    expect(current()).toBe("Address");
    expect(back.getAttribute("aria-disabled")).toBe("true");
    await click(back);
    expect(host.step()).toBe(0);
    await click(next);
    expect([current(), panel()]).toEqual(["Payment", "B"]);
    const [first, second, third] = [...root.querySelectorAll("li")];
    expect(first!.textContent).toContain("Completed");
    expect(second!.querySelector(".axe-stepper__indicator")!.textContent).toBe("P");
    expect(second!.textContent).toContain("Optional");
    expect(third!.textContent).toContain("Error");
    await click(next);
    await click(next);
    await click(next);
    expect([host.step(), panel()]).toEqual([3, "Done"]);
    expect(next.getAttribute("aria-disabled")).toBe("true");
  });

  it("goes back by clicking an earlier step", async () => {
    const { fixture, host, root, click } = await setup();
    host.step.set(1);
    host.clickable.set(true);
    await fixture.whenStable();
    const headers = [...root.querySelectorAll<HTMLElement>(".axe-stepper__header")];
    expect(headers.map((h) => h.tagName)).toEqual(["BUTTON", "BUTTON", "DIV"]);
    await click(headers[0]!);
    expect(host.step()).toBe(0);
  });
});
