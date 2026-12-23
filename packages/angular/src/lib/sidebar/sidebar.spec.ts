import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NEXA_SIDEBAR } from "./sidebar";

/** jsdom has no layout: this one tells the width when the test says so. */
let resize: (width: number) => void = () => {};
class FakeResizeObserver {
  constructor(callback: (entries: Array<{ contentRect: { width: number } }>) => void) {
    resize = (width) => callback([{ contentRect: { width } }]);
  }
  observe() {}
  disconnect() {}
}

@Component({
  imports: [NEXA_SIDEBAR],
  template: `
    <nexa-sidebar-layout [(collapsed)]="collapsed">
      <nexa-sidebar label="Menu">
        <nav nexaSidebarContent aria-label="Main">
          <nexa-sidebar-group label="Shop" collapsible>
            <li>
              <a nexaSidebarItem class="home" href="#home" badge="3" active><i nexaSidebarIcon></i>Home</a>
            </li>
            <nexa-sidebar-submenu label="Products">
              <i nexaSidebarIcon></i>
              <li><a nexaSidebarItem class="sub" href="#all">All</a></li>
            </nexa-sidebar-submenu>
          </nexa-sidebar-group>
        </nav>
      </nexa-sidebar>
      <main nexaSidebarMain><button nexaSidebarTrigger></button></main>
    </nexa-sidebar-layout>
  `,
})
class Host {
  readonly collapsed = signal(false);
}

describe("NexaSidebar", () => {
  async function setup() {
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
    const fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const get = (selector: string) => fixture.nativeElement.querySelector(selector) as HTMLElement;
    const click = async (element: HTMLElement) => {
      element.click();
      await fixture.whenStable();
    };
    return { fixture, host: fixture.componentInstance, get, click, trigger: get(".nexa-sidebar-trigger") };
  }
  afterEach(() => {
    document.body.innerHTML = "";
    vi.unstubAllGlobals();
  });

  it("has rows, groups and rows inside rows", async () => {
    const { get, click } = await setup();
    expect(get(".home").getAttribute("aria-current")).toBe("page");
    expect(get(".home .nexa-sidebar__badge").textContent).toBe("3");
    expect(get(".home .nexa-sidebar__icon i")).not.toBeNull();
    expect(get(".home .nexa-sidebar__label").textContent).toBe("Home");
    const products = get(".nexa-sidebar__submenu > button");
    const sub = get(".nexa-sidebar__sub");
    expect(sub.hidden).toBe(true);
    await click(products);
    expect(products.getAttribute("aria-expanded")).toBe("true");
    expect(sub.hidden).toBe(false);
    await click(get("button.nexa-sidebar__group-label"));
    expect(get(".nexa-sidebar__list").hidden).toBe(true);
  });

  it("collapses with the trigger and with Ctrl+B, and makes room for rows inside a row", async () => {
    const { fixture, host, get, click, trigger } = await setup();
    expect(trigger.getAttribute("aria-label")).toBe("Close sidebar");
    await click(trigger);
    expect(host.collapsed()).toBe(true);
    expect(get("nexa-sidebar").className).toContain("nexa-sidebar-layer--icons");
    await click(get(".nexa-sidebar__submenu > button"));
    expect(host.collapsed()).toBe(false);
    expect(get(".nexa-sidebar__sub").hidden).toBe(false);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "b", ctrlKey: true, cancelable: true }));
    await fixture.whenStable();
    expect(host.collapsed()).toBe(true);
  });

  it("is a dialog over the content on a narrow layout", async () => {
    const { fixture, get, click, trigger } = await setup();
    resize(400);
    await fixture.whenStable();
    expect(get("nexa-sidebar").className).toContain("nexa-sidebar-layer--over");
    trigger.focus();
    await click(trigger);
    const panel = get(".nexa-sidebar");
    expect(panel.getAttribute("role")).toBe("dialog");
    expect(document.activeElement).toBe(panel);
    expect(document.body.style.overflow).toBe("hidden");
    panel.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    await fixture.whenStable();
    expect(panel.getAttribute("role")).toBeNull();
    expect(document.activeElement).toBe(trigger);
    expect(document.body.style.overflow).toBe("");
    await click(trigger);
    await click(get(".home"));
    expect(panel.getAttribute("role")).toBeNull();
    await click(trigger);
    await click(get("nexa-sidebar"));
    expect(panel.getAttribute("role")).toBeNull();
  });
});
