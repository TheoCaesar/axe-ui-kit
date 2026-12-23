import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { NexaCalendarDay } from "../calendar/calendar";
import { NEXA_DIALOG } from "../dialog/dialog";
import { NexaDatePicker } from "./date-picker";

@Component({
  imports: [NexaDatePicker, NexaCalendarDay],
  template: `
    <nexa-date-picker
      label="Date"
      today="2026-12-22"
      max="2026-12-31"
      [presets]="presets"
      [openOnClick]="openOnClick()"
      [(value)]="value"
      (valueChange)="changes.push($event)"
    >
      <ng-template nexaCalendarDay let-day>{{ day.text }}!</ng-template>
    </nexa-date-picker>
  `,
})
class SingleHost {
  readonly value = signal<string | null>("2026-12-10");
  readonly openOnClick = signal(false);
  readonly changes: unknown[] = [];
  readonly presets = [
    { label: "Yesterday", value: () => "2026-12-21" },
    { label: "New year", value: "2027-01-01" },
  ];
}

@Component({
  imports: [NexaDatePicker, ReactiveFormsModule],
  template: `
    <nexa-date-picker
      label="Stay"
      mode="range"
      name="from"
      endName="to"
      today="2026-12-22"
      clearable
      errorText="Choose your stay"
      [formControl]="control"
    />
  `,
})
class RangeHost {
  readonly control = new FormControl<{ start: string; end: string } | null>(null, Validators.required);
}

@Component({
  imports: [NexaDatePicker],
  template: `<nexa-date-picker label="Days" mode="multiple" [labels]="labels()" [value]="value" />`,
})
class MultipleHost {
  readonly value = ["2026-12-24", "2026-12-25", "2026-12-28"];
  readonly labels = signal<{ more?: (count: number) => string }>({});
}

@Component({
  imports: [NexaDatePicker, ...NEXA_DIALOG],
  template: `
    <nexa-dialog [(open)]="open">
      <h2 nexaDialogTitle>Order</h2>
      <nexa-date-picker label="Date" today="2026-12-22" />
    </nexa-dialog>
  `,
})
class DialogHost {
  readonly open = signal(true);
}

async function setup<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const fields = () => [...document.querySelectorAll<HTMLInputElement>("nexa-date-picker input[type=text]")];
  const toggle = () => document.querySelector<HTMLButtonElement>(".nexa-date-picker__toggle")!;
  const panel = () => document.querySelector(".nexa-date-picker__panel");
  const button = (name: string) =>
    [...document.querySelectorAll<HTMLButtonElement>("button")].find((b) =>
      (b.getAttribute("aria-label") ?? b.textContent)!.includes(name),
    )!;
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
  const type_ = async (input: HTMLInputElement, text: string) => {
    input.focus();
    input.value = text;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await fixture.whenStable();
  };
  const blur = async () => {
    (document.activeElement as HTMLElement).blur();
    await fixture.whenStable();
  };
  return {
    fixture,
    host: fixture.componentInstance,
    fields,
    toggle,
    panel,
    button,
    click,
    press,
    type: type_,
    blur,
  };
}

describe("NexaDatePicker", () => {
  afterEach(() => TestBed.resetTestingModule());

  it("picks a date and gives focus back", async () => {
    const { host, fields, toggle, panel, button, click, press } = await setup(SingleHost);
    expect(fields()[0]!.value).toBe("12/10/2026");
    await click(toggle());
    expect(toggle().getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(button("December 10,"));
    expect(button("December 10,").textContent!.trim()).toBe("10!");
    await click(button("December 24,"));
    expect(host.changes).toEqual(["2026-12-24"]);
    expect(fields()[0]!.value).toBe("12/24/2026");
    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(toggle());
    // From the field it goes back to the field.
    fields()[0]!.focus();
    await press("ArrowDown");
    expect(document.activeElement).toBe(button("December 24,"));
    await press("Escape");
    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(fields()[0]);
  });

  it("reads typed dates and puts back nonsense", async () => {
    const { host, fields, press, type, blur } = await setup(SingleHost);
    const input = fields()[0]!;
    expect(input.placeholder).toBe("MM/DD/YYYY");
    await type(input, "24 dec");
    expect(host.changes).toEqual([]);
    await press("Enter");
    expect(host.changes).toEqual(["2026-12-24"]);
    for (const wrong of ["1/1/2027", "soon"]) {
      await type(input, wrong);
      await blur();
      expect(input.value).toBe("12/24/2026");
    }
    await type(input, "");
    await blur();
    expect(host.changes).toEqual(["2026-12-24", null]);
  });

  it("offers presets, and opens on a click without taking the focus", async () => {
    const { fixture, host, fields, toggle, panel, button, click, blur } = await setup(SingleHost);
    await click(toggle());
    expect(button("New year").disabled).toBe(true);
    await click(button("Yesterday"));
    expect(host.value()).toBe("2026-12-21");
    expect(panel()).toBeNull();
    host.openOnClick.set(true);
    await fixture.whenStable();
    fields()[0]!.focus();
    await click(fields()[0]!);
    expect(panel()).not.toBeNull();
    expect(document.activeElement).toBe(fields()[0]);
    fields()[0]!.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true }));
    await fixture.whenStable();
    expect(panel()).not.toBeNull();
    await blur();
    expect(panel()).toBeNull();
  });

  it("takes a period, typed or picked, in a form", async () => {
    const { fixture, host, fields, toggle, panel, button, click, type, blur } = await setup(RangeHost);
    const [start, end] = fields();
    expect(start!.required).toBe(true);
    await type(start!, "12/24");
    await blur();
    // Half a period is no value.
    expect(start!.value).toBe("");
    expect(host.control.touched).toBe(true);
    expect(document.querySelector(".nexa-input__error")!.textContent).toBe("Choose your stay");
    await type(start!, "12/24");
    end!.focus();
    await fixture.whenStable();
    expect(start!.value).toBe("12/24/2026");
    await type(end!, "12/28");
    await blur();
    expect(host.control.value).toEqual({ start: "2026-12-24", end: "2026-12-28" });
    const sent = [...document.querySelectorAll<HTMLInputElement>("nexa-date-picker input[type=hidden]")];
    expect(sent.map((i) => `${i.name}=${i.value}`)).toEqual(["from=2026-12-24", "to=2026-12-28"]);
    await click(toggle());
    await click(button("December 1,"));
    expect(panel()).not.toBeNull();
    await click(button("December 3,"));
    expect(panel()).toBeNull();
    expect([start!.value, end!.value]).toEqual(["12/01/2026", "12/03/2026"]);
    await click(button("Clear"));
    expect(host.control.value).toBeNull();
    expect(document.activeElement).toBe(start);
    host.control.disable();
    await fixture.whenStable();
    expect(toggle().disabled).toBe(true);
  });

  it("says how many dates it doesn't name, translatable", async () => {
    const { fixture, host, fields } = await setup(MultipleHost);
    expect(fields()[0]!.value).toBe("12/24/2026, 12/25/2026 & 1 more");
    host.labels.set({ more: (count) => `en nog ${count}` });
    await fixture.whenStable();
    expect(fields()[0]!.value).toBe("12/24/2026, 12/25/2026 en nog 1");
  });

  it("closes only itself inside a dialog", async () => {
    const { host, toggle, panel, click, press } = await setup(DialogHost);
    await click(toggle());
    expect(panel()).not.toBeNull();
    await press("Escape");
    expect(panel()).toBeNull();
    expect(host.open()).toBe(true);
  });
});
