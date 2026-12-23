import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import type { TimePickerView } from "@nexa-ui/core";
import { NexaTimePicker } from "./time-picker";

@Component({
  imports: [NexaTimePicker, ReactiveFormsModule],
  template: `
    <nexa-time-picker label="Start" name="start" min="08:00" clearable [view]="view()" [formControl]="time" />
  `,
})
class Host {
  readonly time = new FormControl<string | null>("09:30");
  readonly view = signal<TimePickerView>("columns");
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const field = document.querySelector<HTMLInputElement>(".nexa-input__native")!;
  const click = async (target: HTMLElement) => {
    target.click();
    await fixture.whenStable();
  };
  const press = async (key: string) => {
    document.activeElement!.dispatchEvent(
      new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
  };
  const type = async (value: string) => {
    field.focus();
    field.value = value;
    field.dispatchEvent(new Event("input", { bubbles: true }));
    await fixture.whenStable();
  };
  const option = (text: string) =>
    [...document.querySelectorAll<HTMLElement>("[role=option]")].find(
      (one) => one.textContent!.trim() === text,
    )!;
  return { fixture, host: fixture.componentInstance, field, click, press, type, option };
}

const popup = () => document.querySelector("[role=dialog]");
const focused = () => document.activeElement!.getAttribute("aria-label");

describe("NexaTimePicker", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("picks with the mouse and the keyboard", async () => {
    const { host, field, click, press, option } = await setup();
    expect(field.value).toBe("9:30 AM");
    await click(document.querySelector<HTMLElement>(".nexa-date-picker__toggle")!);
    expect(focused()).toBe("Hours");
    await click(option("PM"));
    expect(host.time.value).toBe("21:30");
    await press("ArrowDown");
    expect(host.time.value).toBe("22:30");
    await press("ArrowRight");
    expect(focused()).toBe("Minutes");
    await press("End");
    expect(field.value).toBe("10:59 PM");
    await press("Enter");
    expect(popup()).toBeNull();
    expect(focused()).toBe("Choose time");
  });

  it("reads typed times, and puts back what isn't allowed", async () => {
    const { fixture, host, field, press, type, click } = await setup();
    await type("1015");
    await press("Enter");
    expect(host.time.value).toBe("10:15");
    await type("7:00");
    field.blur();
    await fixture.whenStable();
    expect(field.value).toBe("10:15 AM");
    expect(document.querySelector<HTMLInputElement>("input[name=start]")!.value).toBe("10:15");
    await click(document.querySelector<HTMLElement>("[aria-label=Clear]")!);
    expect(host.time.value).toBeNull();
    expect(document.activeElement).toBe(field);
  });

  it("closes after a choice from one list", async () => {
    const { fixture, host, field, press, click, option } = await setup();
    host.view.set("list");
    await fixture.whenStable();
    field.focus();
    await press("ArrowDown");
    expect(focused()).toBe("Times");
    await click(option("11:00 AM"));
    expect(host.time.value).toBe("11:00");
    expect(popup()).toBeNull();
    expect(document.activeElement).toBe(field);
  });
});
