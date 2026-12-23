import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { NEXA_DIALOG } from "../dialog/dialog";
import { NexaOption } from "../listbox/listbox";
import { NexaSelect } from "./select";

const sizes = [
  { value: "s", label: "Small", group: "Common" },
  { value: "m", label: "Medium", group: "Common" },
  { value: "l", label: "Large", disabled: true, group: "Common" },
  { value: "xl", label: "Extra large", group: "Special" },
];

@Component({
  imports: [NexaSelect],
  template: `<nexa-select label="Size" [options]="sizes" [(value)]="value" clearable />`,
})
class SingleHost {
  readonly sizes = sizes;
  readonly value = signal<string | null>("m");
}

@Component({
  imports: [NexaSelect, NexaOption],
  template: `
    <nexa-select
      ariaLabel="Sizes"
      name="size"
      multiple
      maxShown="1"
      [moreText]="moreText()"
      [options]="sizes"
      [(value)]="value"
    >
      <ng-template nexaOption let-option let-selected="selected"
        >{{ option.label }}{{ selected ? "!" : "" }}</ng-template
      >
    </nexa-select>
  `,
})
class MultipleHost {
  readonly sizes = sizes;
  readonly value = signal<string[]>(["s"]);
  readonly moreText = signal<((count: number) => string) | undefined>(undefined);
}

@Component({
  imports: [NexaSelect, ReactiveFormsModule],
  template: `<nexa-select label="Size" errorText="Pick one" [options]="sizes" [formControl]="control" />`,
})
class FormHost {
  readonly sizes = sizes;
  readonly control = new FormControl<string | null>(null, Validators.required);
}

@Component({
  imports: [NexaSelect, NEXA_DIALOG],
  template: `
    <nexa-dialog [(open)]="open"
      ><button>First</button><nexa-select label="Size" [options]="sizes"
    /></nexa-dialog>
  `,
})
class DialogHost {
  readonly sizes = sizes;
  readonly open = signal(true);
}

async function setup<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const field = () => document.querySelector<HTMLElement>("[role=combobox]")!;
  const press = async (key: string) => {
    field().dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
    await fixture.whenStable();
  };
  const click = async (el: HTMLElement) => {
    el.click();
    await fixture.whenStable();
  };
  const options = () => [...document.querySelectorAll<HTMLElement>("[role=option]")];
  const active = () => {
    const id = field().getAttribute("aria-activedescendant");
    return id ? document.getElementById(id)?.textContent?.trim() : undefined;
  };
  const text = () => field().textContent!.trim();
  return { fixture, host: fixture.componentInstance, field, press, click, options, active, text };
}

describe("NexaSelect", () => {
  afterEach(() => TestBed.resetTestingModule());

  it("works from the keyboard", async () => {
    const { host, field, press, active, text, options } = await setup(SingleHost);
    expect(text()).toBe("Medium");
    field().focus();
    await press("ArrowDown");
    const list = document.querySelector("[role=listbox]")!;
    expect(field().getAttribute("aria-controls")).toBe(list.id);
    expect(list.closest(".nexa-listbox")!.parentElement).toBe(document.body);
    expect(document.querySelectorAll("[role=group]").length).toBe(2);
    expect(active()).toBe("Medium");
    await press("ArrowDown");
    expect(active()).toBe("Extra large");
    await press("Enter");
    expect([host.value(), text(), options().length]).toEqual(["xl", "Extra large", 0]);
    await press("s");
    expect(active()).toBe("Small");
    await press("Escape");
    expect([host.value(), options().length]).toEqual(["xl", 0]);
  });

  it("chooses with the mouse, clears, and closes on blur", async () => {
    const { fixture, host, field, click, options } = await setup(SingleHost);
    field().focus();
    await click(field());
    await click(options()[2]!);
    expect(host.value()).toBe("m"); // disabled
    await click(options()[0]!);
    expect(host.value()).toBe("s");
    await click(document.querySelector<HTMLElement>(".nexa-select__clear")!);
    expect(host.value()).toBeNull();
    await click(field());
    field().blur();
    await fixture.whenStable();
    expect(options().length).toBe(0);
  });

  it("chooses several, with a custom option template", async () => {
    const { fixture, host, field, click, options, text } = await setup(MultipleHost);
    await click(field());
    expect(options()[0]!.textContent!.trim()).toBe("Small!");
    await click(options()[1]!);
    expect(host.value()).toEqual(["s", "m"]);
    expect(text()).toBe("Small & 1 more");
    host.moreText.set((count) => `en nog ${count}`);
    await fixture.whenStable();
    expect(text()).toBe("Small en nog 1");
    expect(options().length).toBe(4);
    const inputs = [...document.querySelectorAll<HTMLInputElement>("input[name=size]")];
    expect(inputs.map((i) => i.value)).toEqual(["s", "m"]);
  });

  it("works with reactive forms", async () => {
    const { fixture, host, field, press } = await setup(FormHost);
    expect(field().getAttribute("aria-required")).toBe("true");
    field().focus();
    field().blur();
    await fixture.whenStable();
    expect(host.control.touched).toBe(true);
    expect(field().getAttribute("aria-invalid")).toBe("true");
    expect(document.querySelector(".nexa-input__error")!.textContent).toBe("Pick one");
    await press("Enter");
    await press("Enter");
    expect(host.control.value).toBe("s");
    host.control.disable();
    await fixture.whenStable();
    expect(field().hasAttribute("tabindex")).toBe(false);
  });

  it("closes only itself inside a dialog, and Tab stays in the dialog", async () => {
    const { host, field, press, options } = await setup(DialogHost);
    field().focus();
    await press("Enter");
    await press("Escape");
    expect([host.open(), options().length]).toEqual([true, 0]);
    await press("Enter");
    await press("Tab");
    expect(document.activeElement).not.toBe(field());
    expect(document.activeElement!.closest("[role=dialog]")).not.toBeNull();
  });
});
