import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NEXA_MENU } from "./menu";

@Component({
  imports: [NEXA_MENU],
  template: `
    <button [nexaMenuTrigger]="menu">Actions</button>
    <button>After</button>
    <nexa-menu #menu>
      <button nexaMenuItem shortcut="Ctrl+E" (click)="log.push('edit')">Edit</button>
      <button nexaMenuItem disabled (click)="log.push('archive')">Archive</button>
      <button nexaMenuItem [nexaMenuTrigger]="share">Share</button>
      <button nexaMenuCheckboxItem [(checked)]="grid">Grid</button>
      <nexa-menu-group label="Sort" nexaMenuRadioGroup [(value)]="sort">
        <button nexaMenuRadioItem value="name">Name</button>
        <button nexaMenuRadioItem value="date">Date</button>
      </nexa-menu-group>
    </nexa-menu>
    <nexa-menu #share>
      <button nexaMenuItem>Email</button>
      <button nexaMenuItem (click)="log.push('link')">Link</button>
    </nexa-menu>
    <div [nexaContextMenuTrigger]="context">Area</div>
    <nexa-menu #context ariaLabel="Canvas"><button nexaMenuItem>Paste</button></nexa-menu>
  `,
})
class Host {
  readonly log: string[] = [];
  readonly grid = signal(false);
  readonly sort = signal<string | null>("name");
}

const menus = () => document.querySelectorAll("[role=menu]").length;
const item = (name: string) =>
  [...document.querySelectorAll<HTMLElement>("[role^=menuitem]")].find(
    (el) => el.querySelector(".nexa-menu__item-label")?.textContent?.trim() === name,
  )!;

async function setup() {
  const fixture = TestBed.createComponent(Host);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const root: HTMLElement = fixture.nativeElement;
  const trigger = root.querySelector("button")!;
  const press = async (key: string) => {
    document.activeElement!.dispatchEvent(
      new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
  };
  const click = async (el: HTMLElement) => {
    el.click();
    await fixture.whenStable();
  };
  const open = async () => {
    trigger.focus();
    await press("ArrowDown");
  };
  return { fixture, host: fixture.componentInstance, root, trigger, press, click, open };
}

describe("NexaMenu", () => {
  it("opens from the keyboard on the first item, with ARIA wiring", async () => {
    const { trigger, open, press } = await setup();
    expect(trigger.getAttribute("aria-haspopup")).toBe("menu");
    await open();
    const menu = document.querySelector("[role=menu]")!;
    expect(menu.parentElement).toBe(document.body);
    expect(menu.getAttribute("aria-labelledby")).toBe(trigger.id);
    expect(document.activeElement).toBe(item("Edit"));
    await press("ArrowDown");
    expect(document.activeElement).toBe(item("Share"));
    await press("d");
    expect(document.activeElement).toBe(item("Date"));
  });

  it("runs the action, closes and returns focus; disabled items do nothing", async () => {
    const { host, trigger, open, click } = await setup();
    await open();
    await click(item("Archive"));
    expect(menus()).toBe(1);
    await click(item("Edit"));
    expect(host.log).toEqual(["edit"]);
    expect(menus()).toBe(0);
    expect(document.activeElement).toBe(trigger);
  });

  it("opens submenus with the arrow keys and closes one level or everything", async () => {
    const { host, trigger, open, press, click } = await setup();
    await open();
    await press("ArrowDown");
    await press("ArrowRight");
    expect(menus()).toBe(2);
    expect(document.activeElement).toBe(item("Email"));
    await press("ArrowLeft");
    expect(menus()).toBe(1);
    expect(document.activeElement).toBe(item("Share"));
    await press("ArrowRight");
    await press("Escape");
    expect(menus()).toBe(1);
    await press("ArrowRight");
    await click(item("Link"));
    expect(host.log).toEqual(["link"]);
    expect(menus()).toBe(0);
    expect(document.activeElement).toBe(trigger);
  });

  it("closes everything on an outside press and moves on with Tab", async () => {
    const { fixture, root, open, press } = await setup();
    await open();
    await press("ArrowDown");
    await press("ArrowRight");
    document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    await fixture.whenStable();
    expect(menus()).toBe(0);
    await open();
    await press("Tab");
    expect(menus()).toBe(0);
    expect(document.activeElement).toBe(root.querySelectorAll("button")[1]);
  });

  it("binds checkbox and radio items and stays open", async () => {
    const { host, open, click } = await setup();
    await open();
    await click(item("Grid"));
    await click(item("Date"));
    expect(host.grid()).toBe(true);
    expect(host.sort()).toBe("date");
    expect(item("Grid").getAttribute("aria-checked")).toBe("true");
    expect(item("Name").getAttribute("aria-checked")).toBe("false");
    expect(menus()).toBe(1);
  });

  it("opens as a context menu", async () => {
    const { fixture, root } = await setup();
    const event = new MouseEvent("contextmenu", { button: 2, clientX: 9, bubbles: true, cancelable: true });
    root.querySelector("div")!.dispatchEvent(event);
    await fixture.whenStable();
    expect(event.defaultPrevented).toBe(true);
    expect(document.querySelector("[role=menu]")?.getAttribute("aria-label")).toBe("Canvas");
  });
});
