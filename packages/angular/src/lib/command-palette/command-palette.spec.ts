import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import type { CommandItemInput } from "@nexa-ui/core";
import { NEXA_COMMAND_PALETTE } from "./command-palette";

@Component({
  imports: [NEXA_COMMAND_PALETTE],
  template: `<nexa-command-palette
    [items]="items"
    [(open)]="open"
    [(query)]="query"
    (itemSelect)="last = $event.item.value"
  />`,
})
class Host {
  readonly open = signal(false);
  readonly query = signal("");
  last = "";
  readonly items: CommandItemInput[] = [
    { value: "new", label: "New file", group: "File", shortcut: "mod+n" },
    { value: "off", label: "Off", group: "File", disabled: true },
    { value: "docs", label: "Docs", href: "#docs" },
    { value: "theme", label: "Theme", keepOpen: true, items: [{ value: "dark", label: "Dark" }] },
  ];
}

describe("NexaCommandPalette", () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const press = async (key: string, init: KeyboardEventInit = {}) => {
      (document.activeElement ?? document.body).dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }),
      );
      await fixture.whenStable();
    };
    const type = async (text: string) => {
      const field = document.querySelector<HTMLInputElement>("[role=combobox]")!;
      field.value = text;
      field.dispatchEvent(new Event("input"));
      await fixture.whenStable();
    };
    const active = () => document.querySelector("[data-active] .nexa-command__text")?.textContent?.trim();
    const options = () =>
      [...document.querySelectorAll("[role=option] .nexa-command__text")].map((el) => el.textContent?.trim());
    return { fixture, host: fixture.componentInstance, press, type, active, options };
  }
  afterEach(() => (document.body.innerHTML = ""));

  it("opens with Ctrl+K, moves, and closes after a choice", async () => {
    const { host, press, active } = await setup();
    await press("k", { ctrlKey: true });
    expect(host.open()).toBe(true);
    const dialog = document.querySelector("[role=dialog]")!;
    expect(dialog.getAttribute("aria-label")).toBe("Command palette");
    expect(document.activeElement?.getAttribute("role")).toBe("combobox");
    expect(active()).toBe("New file");
    await press("ArrowDown");
    expect(active()).toBe("Docs");
    await press("ArrowUp");
    await press("Enter");
    expect(host.last).toBe("new");
    expect(host.open()).toBe(false);
    expect(document.querySelector("[role=dialog]")).toBeNull();
  });

  it("searches, opens a sub page and goes back", async () => {
    const { host, press, type, active, options } = await setup();
    host.open.set(true);
    await press("Shift");
    await type("zzz");
    expect(options()).toEqual([]);
    expect(document.querySelector("[role=status]")?.textContent).toBe("Nothing found");
    await type("the");
    expect(document.querySelector("mark")?.textContent).toBe("The");
    await press("Enter");
    expect(options()).toEqual(["Dark"]);
    expect(host.open()).toBe(true);
    expect(host.query()).toBe("");
    await press("Backspace");
    expect(active()).toBe("Theme");
    // Enter right after typing, before Angular has drawn the new list.
    void type("theme");
    await press("Enter");
    expect(options()).toEqual(["Dark"]);
    await press("Backspace");
    await type("doc");
    await press("Escape");
    expect(host.open()).toBe(false);
    expect(host.query()).toBe("");
  });
});
