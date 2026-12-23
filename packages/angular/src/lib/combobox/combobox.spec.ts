import { Component, computed, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NexaCombobox } from "./combobox";

const countries = [
  { value: "br", label: "Brazil" },
  { value: "nl", label: "Netherlands", keywords: ["Holland"] },
  { value: "no", label: "Norway" },
];

@Component({
  imports: [NexaCombobox],
  template: `
    <nexa-combobox
      label="Country"
      clearable
      creatable
      [options]="countries"
      [(value)]="value"
      (optionCreate)="created.push($event)"
    />
  `,
})
class SingleHost {
  readonly countries = countries;
  readonly value = signal<string | null>("br");
  readonly created: string[] = [];
}

@Component({
  imports: [NexaCombobox],
  template: `<nexa-combobox label="C" multiple hideSelected [options]="countries" [(value)]="value" />`,
})
class MultipleHost {
  readonly countries = countries;
  readonly value = signal<string[]>([]);
}

@Component({
  imports: [NexaCombobox],
  template: `<nexa-combobox
    label="C"
    [filter]="false"
    [options]="found()"
    (inputChange)="text.set($event)"
  />`,
})
class RemoteHost {
  readonly text = signal("");
  readonly found = computed(() =>
    this.text() ? countries.filter((c) => c.label.toLowerCase().startsWith(this.text())) : [],
  );
}

async function setup<T>(host: new () => T) {
  const fixture = TestBed.createComponent(host);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const root: HTMLElement = fixture.nativeElement;
  const field = root.querySelector<HTMLInputElement>("[role=combobox]")!;
  const press = async (key: string) => {
    field.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
    await fixture.whenStable();
  };
  const type = async (text: string) => {
    field.value = text;
    field.dispatchEvent(new Event("input"));
    await fixture.whenStable();
  };
  const options = () => [...document.querySelectorAll<HTMLElement>("[role=option]")];
  const names = () => options().map((o) => o.textContent!.trim());
  const click = async (el: HTMLElement) => {
    el.click();
    await fixture.whenStable();
  };
  return { fixture, host: fixture.componentInstance, root, field, press, type, options, names, click };
}

describe("NexaCombobox", () => {
  afterEach(() => TestBed.resetTestingModule());

  it("filters while typing and chooses with Enter", async () => {
    const { host, field, type, press, names } = await setup(SingleHost);
    expect(field.value).toBe("Brazil");
    await type("holl");
    expect(names()).toEqual(["Netherlands", "Create “holl”"]);
    await press("Enter");
    expect([host.value(), field.value, names().length]).toEqual(["nl", "Netherlands", 0]);
  });

  it("puts the chosen text back when leaving; emptying clears", async () => {
    const { fixture, host, field, type } = await setup(SingleHost);
    field.focus();
    await type("xyz");
    field.blur();
    await fixture.whenStable();
    expect([host.value(), field.value]).toEqual(["br", "Brazil"]);
    await type("");
    expect(host.value()).toBeNull();
  });

  it("creates options, and Escape closes before it clears", async () => {
    const { host, field, type, press } = await setup(SingleHost);
    await type("Atlantis");
    await press("Enter");
    expect([host.created, host.value(), field.value]).toEqual([["Atlantis"], "Atlantis", "Atlantis"]);
    await press("ArrowDown");
    await press("Escape");
    expect(host.value()).toBe("Atlantis");
    await press("Escape");
    expect(host.value()).toBeNull();
  });

  it("shows several values as chips", async () => {
    const { host, root, field, click, press, options, names } = await setup(MultipleHost);
    await click(field);
    await click(options()[0]!);
    expect(names()).toEqual(["Netherlands", "Norway"]);
    await click(options()[1]!);
    expect(host.value()).toEqual(["br", "no"]);
    await press("Backspace");
    expect(host.value()).toEqual(["br"]);
    await click(root.querySelector<HTMLElement>("[aria-label='Remove Brazil']")!);
    expect(host.value()).toEqual([]);
  });

  it("remembers labels of options from a server", async () => {
    const { field, type, press, names } = await setup(RemoteHost);
    await type("nor");
    expect(names()).toEqual(["Norway"]);
    await press("Enter");
    expect(field.value).toBe("Norway");
  });
});
