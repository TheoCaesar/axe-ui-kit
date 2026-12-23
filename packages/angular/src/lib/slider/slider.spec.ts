import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { NexaSlider } from "./slider";

@Component({
  imports: [NexaSlider],
  template: `
    <nexa-slider
      label="Price"
      name="price"
      minDistance="10"
      showValue
      [formatValue]="format"
      [(value)]="value"
      (valueCommit)="committed.push($event)"
    />
  `,
})
class RangeHost {
  readonly value = signal([20, 60]);
  readonly committed: number[][] = [];
  readonly format = (value: number) => `€${value}`;
}

@Component({
  imports: [NexaSlider, ReactiveFormsModule],
  template: `<nexa-slider label="Volume" errorText="Too loud" marks step="10" [formControl]="control" />`,
})
class FormHost {
  readonly control = new FormControl(40, Validators.max(50));
}

async function setup<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const element = fixture.nativeElement as HTMLElement;
  const thumbs = () => [...element.querySelectorAll<HTMLElement>("[role=slider]")];
  const press = async (key: string, index = 0) => {
    thumbs()[index]!.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
    await fixture.whenStable();
  };
  // jsdom has no layout: pretend the rail is 100px wide, so 1px is 1%.
  element.querySelector<HTMLElement>(".nexa-slider__rail")!.getBoundingClientRect = () =>
    ({ left: 0, top: 0, width: 100, height: 100 }) as DOMRect;
  const pointer = async (name: string, clientX: number) => {
    const event = new MouseEvent(name, { bubbles: true, cancelable: true, clientX, button: 0 });
    Object.assign(event, { pointerId: 1, isPrimary: true });
    element.querySelector(".nexa-slider__control")!.dispatchEvent(event);
    await fixture.whenStable();
  };
  return { fixture, host: fixture.componentInstance, element, thumbs, press, pointer };
}

describe("NexaSlider", () => {
  afterEach(() => TestBed.resetTestingModule());

  it("drags a range, with named thumbs", async () => {
    const { host, element, thumbs, pointer } = await setup(RangeHost);
    expect(element.querySelector("nexa-slider")!.getAttribute("role")).toBe("group");
    expect(element.querySelector(".nexa-slider__value")!.textContent).toBe("€20 – €60");
    const [low] = thumbs();
    const name = low!.getAttribute("aria-labelledby")!.split(" ");
    expect(name.map((id) => document.getElementById(id)!.getAttribute("aria-label") ?? "Price")).toEqual([
      "Price",
      "Minimum",
    ]);
    await pointer("pointerdown", 30);
    expect(document.activeElement).toBe(low);
    expect(low!.hasAttribute("data-dragging")).toBe(true);
    await pointer("pointermove", 90);
    expect(host.committed).toEqual([]);
    await pointer("pointerup", 90);
    expect(host.value()).toEqual([50, 60]);
    expect(host.committed).toEqual([[50, 60]]);
    expect(low!.style.getPropertyValue("--nexa-slider-position")).toBe("50%");
    const inputs = [...element.querySelectorAll<HTMLInputElement>("input[name=price]")];
    expect(inputs.map((i) => i.value)).toEqual(["50", "60"]);
  });

  it("works with the keyboard and reactive forms", async () => {
    const { fixture, host, element, thumbs, press } = await setup(FormHost);
    expect(element.querySelectorAll(".nexa-slider__mark").length).toBe(11);
    await press("ArrowRight");
    expect(host.control.value).toBe(50);
    expect(thumbs()[0]!.hasAttribute("aria-invalid")).toBe(false);
    await press("End");
    expect(host.control.value).toBe(100);
    const described = thumbs()[0]!.getAttribute("aria-describedby")!;
    expect(document.getElementById(described)!.textContent).toBe("Too loud");
    thumbs()[0]!.dispatchEvent(new FocusEvent("blur"));
    expect(host.control.touched).toBe(true);
    host.control.disable();
    await fixture.whenStable();
    expect(thumbs()[0]!.hasAttribute("tabindex")).toBe(false);
    await press("Home");
    expect(host.control.value).toBe(100);
  });
});
