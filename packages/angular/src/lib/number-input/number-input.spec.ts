import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { NexaNumberInput } from "./number-input";

@Component({
  imports: [NexaNumberInput],
  template: `<nexa-number-input
    label="Guests"
    name="guests"
    min="1"
    max="4"
    stepOnWheel
    [(value)]="value"
  />`,
})
class Host {
  readonly value = signal<number | null>(2);
}

@Component({
  imports: [NexaNumberInput, ReactiveFormsModule],
  template: `
    <nexa-number-input
      label="Price"
      locale="nl-NL"
      precision="2"
      errorText="Too cheap"
      [formControl]="price"
    />
  `,
})
class FormHost {
  readonly price = new FormControl<number | null>(null, [Validators.required, Validators.min(5)]);
}

async function setup<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const root: HTMLElement = fixture.nativeElement;
  const field = root.querySelector<HTMLInputElement>("[role=spinbutton]")!;
  const act = async (run: () => void) => {
    run();
    await fixture.whenStable();
  };
  const press = (key: string) =>
    act(() => field.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })));
  const type_ = (value: string) =>
    act(() => {
      field.value = value;
      field.dispatchEvent(new Event("input", { bubbles: true }));
    });
  return { host: fixture.componentInstance, root, field, act, press, type: type_ };
}

describe("NexaNumberInput", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("steps with keys, buttons and the wheel", async () => {
    const { host, root, field, act, press } = await setup(Host);
    await press("ArrowUp");
    expect(host.value()).toBe(3);
    const increase = root.querySelector<HTMLButtonElement>("[aria-label=Increase]")!;
    await act(() => increase.click());
    expect(field.value).toBe("4");
    expect(increase.disabled).toBe(true);
    await press("Home");
    expect(field.getAttribute("aria-valuenow")).toBe("1");
    await act(() => {
      field.focus();
      field.dispatchEvent(new WheelEvent("wheel", { deltaY: -5, cancelable: true }));
    });
    expect(host.value()).toBe(2);
    expect(root.querySelector<HTMLInputElement>("input[name=guests]")!.value).toBe("2");
  });

  it("works with a form control", async () => {
    const { host, root, field, act, press, type } = await setup(FormHost);
    expect(field.required).toBe(true);
    await type("3,5");
    expect(host.price.value).toBeNull();
    await press("Enter");
    expect(host.price.value).toBe(3.5);
    expect(field.value).toBe("3,50");
    expect(root.querySelector(".nexa-input__error")!.textContent).toBe("Too cheap");
    await type("abc");
    await act(() => field.dispatchEvent(new Event("blur")));
    expect(field.value).toBe("3,50");
    await act(() => host.price.setValue(1250));
    expect(field.value).toBe("1.250,00");
    await act(() => host.price.disable());
    expect(field.disabled).toBe(true);
  });
});
