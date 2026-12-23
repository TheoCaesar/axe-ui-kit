import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NEXA_STEPPER } from "./stepper";

@Component({
  imports: [NEXA_STEPPER],
  template: `
    <nexa-stepper [(value)]="step" [clickable]="clickable()">
      <ol nexaStepperList aria-label="Checkout">
        <li nexaStep label="Address"></li>
        <li nexaStep label="Payment" optional><i nexaStepIcon>P</i>Inline</li>
        <li nexaStep label="Review" error></li>
      </ol>
      <div [nexaStepperPanel]="0">A</div>
      <div [nexaStepperPanel]="1">B</div>
      <div nexaStepperPanel="complete">Done</div>
      <button nexaStepperPrevious>Back</button>
      <button nexaStepperNext>Next</button>
    </nexa-stepper>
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
  const back = root.querySelector<HTMLButtonElement>("[nexaStepperPrevious]")!;
  const next = root.querySelector<HTMLButtonElement>("[nexaStepperNext]")!;
  const click = async (el: HTMLElement) => {
    el.click();
    await fixture.whenStable();
  };
  const panel = () => root.querySelector(".nexa-stepper__panel:not([hidden])")?.textContent;
  const current = () => root.querySelector("[aria-current=step] .nexa-stepper__label")?.textContent;
  return { fixture, host: fixture.componentInstance, root, back, next, click, panel, current };
}

describe("NexaStepper", () => {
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
    expect(second!.querySelector(".nexa-stepper__indicator")!.textContent).toBe("P");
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
    const headers = [...root.querySelectorAll<HTMLElement>(".nexa-stepper__header")];
    expect(headers.map((h) => h.tagName)).toEqual(["BUTTON", "BUTTON", "DIV"]);
    await click(headers[0]!);
    expect(host.step()).toBe(0);
  });
});
