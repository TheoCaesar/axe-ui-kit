import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import type { TabsActivationMode, TabsOrientation, TextDirection } from "@axe-ui/core";
import { AXE_TABS } from "./tabs";

@Component({
  imports: [AXE_TABS],
  template: `
    <axe-tabs
      [(value)]="value"
      [activationMode]="mode()"
      [orientation]="orientation()"
      [dir]="dir()"
      [loop]="loop()"
    >
      <div axeTabList aria-label="Settings">
        <button axeTab value="account">Account</button>
        <button axeTab value="billing" disabled>Billing</button>
        <button axeTab value="password">Password</button>
        <button axeTab value="team">Team</button>
      </div>
      <div axeTabPanel value="account">Account panel</div>
      <div axeTabPanel value="billing">Billing panel</div>
      <div axeTabPanel value="password">Password panel</div>
      <div axeTabPanel value="team">Team panel</div>
    </axe-tabs>
  `,
})
class Host {
  readonly value = signal<string | undefined>(undefined);
  readonly mode = signal<TabsActivationMode>("automatic");
  readonly orientation = signal<TabsOrientation>("horizontal");
  readonly dir = signal<TextDirection>("ltr");
  readonly loop = signal(true);
}

function setup(init?: (host: Host) => void) {
  const fixture = TestBed.createComponent(Host);
  init?.(fixture.componentInstance);
  fixture.detectChanges();
  const root: HTMLElement = fixture.nativeElement;
  const tab = (name: string) =>
    [...root.querySelectorAll<HTMLButtonElement>("[role=tab]")].find((t) => t.textContent?.trim() === name)!;
  const visiblePanel = () =>
    [...root.querySelectorAll<HTMLElement>("[role=tabpanel]")].filter((p) => !p.hidden);
  const key = (target: HTMLElement, key: string) => {
    target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
    fixture.detectChanges();
  };
  return { fixture, host: fixture.componentInstance, root, tab, visiblePanel, key };
}

describe("AxeTabs", () => {
  it("selects the first enabled tab by default and wires ARIA", () => {
    const { root, tab, visiblePanel } = setup();
    expect(root.querySelector("[role=tablist]")?.getAttribute("aria-orientation")).toBe("horizontal");
    expect(tab("Account").getAttribute("aria-selected")).toBe("true");
    expect(tab("Account").tabIndex).toBe(0);
    expect(tab("Password").tabIndex).toBe(-1);
    expect(tab("Billing").disabled).toBe(true);
    const panels = visiblePanel();
    expect(panels.length).toBe(1);
    expect(panels[0]?.textContent).toBe("Account panel");
    expect(panels[0]?.getAttribute("aria-labelledby")).toBe(tab("Account").id);
    expect(tab("Account").getAttribute("aria-controls")).toBe(panels[0]?.id);
  });

  it("selects on click through [(value)]", () => {
    const { fixture, host, tab, visiblePanel } = setup();
    tab("Team").click();
    fixture.detectChanges();
    expect(host.value()).toBe("team");
    expect(visiblePanel()[0]?.textContent).toBe("Team panel");
  });

  it("moves with arrows, skips disabled tabs, wraps and selects automatically", () => {
    const { host, tab, key } = setup();
    tab("Account").focus();
    key(tab("Account"), "ArrowRight");
    expect(document.activeElement).toBe(tab("Password"));
    expect(host.value()).toBe("password");
    key(tab("Password"), "End");
    expect(document.activeElement).toBe(tab("Team"));
    key(tab("Team"), "ArrowRight");
    expect(document.activeElement).toBe(tab("Account"));
    key(tab("Account"), "Home");
    expect(document.activeElement).toBe(tab("Account"));
  });

  it("only moves focus in manual mode", () => {
    const { host, tab, key } = setup((h) => h.mode.set("manual"));
    tab("Account").focus();
    key(tab("Account"), "ArrowRight");
    expect(document.activeElement).toBe(tab("Password"));
    expect(host.value()).toBeUndefined();
    expect(tab("Account").getAttribute("aria-selected")).toBe("true");
  });

  it("uses Up/Down when vertical, reverses in RTL, and respects loop=false", () => {
    let t = setup((h) => h.orientation.set("vertical"));
    t.tab("Account").focus();
    t.key(t.tab("Account"), "ArrowRight");
    expect(document.activeElement).toBe(t.tab("Account"));
    t.key(t.tab("Account"), "ArrowDown");
    expect(document.activeElement).toBe(t.tab("Password"));
    t.fixture.destroy();

    t = setup((h) => h.dir.set("rtl"));
    t.tab("Account").focus();
    t.key(t.tab("Account"), "ArrowLeft");
    expect(document.activeElement).toBe(t.tab("Password"));
    t.fixture.destroy();

    t = setup((h) => {
      h.loop.set(false);
      h.value.set("team");
    });
    t.tab("Team").focus();
    t.key(t.tab("Team"), "ArrowRight");
    expect(document.activeElement).toBe(t.tab("Team"));
  });
});

@Component({
  imports: [AXE_TABS],
  template: `
    <axe-tabs iconPosition="top">
      <div axeTabList aria-label="Mail">
        <button axeTab value="inbox">
          <svg axeTabIcon></svg>Inbox<span axeTabBadge [count]="120"></span>
        </button>
        <button axeTab value="home" iconOnly aria-label="Home"><svg axeTabIcon></svg></button>
        <button axeTab value="spam">Spam<span axeTabBadge [count]="0"></span></button>
        <button axeTab value="news">News<span axeTabBadge>New</span></button>
      </div>
    </axe-tabs>
  `,
})
class IconHost {}

describe("AxeTab icons and badges", () => {
  it("styles icons, caps counts, hides zero and marks icon-only tabs", () => {
    const fixture = TestBed.createComponent(IconHost);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const tabs = [...root.querySelectorAll<HTMLButtonElement>("[role=tab]")];
    const [inbox, home, spam, news] = tabs as [
      HTMLButtonElement,
      HTMLButtonElement,
      HTMLButtonElement,
      HTMLButtonElement,
    ];

    expect(root.querySelector("axe-tabs")?.classList.contains("axe-tabs--icon-top")).toBe(true);
    const icon = inbox.querySelector("svg");
    expect(icon?.classList.contains("axe-tabs__icon")).toBe(true);
    expect(icon?.getAttribute("aria-hidden")).toBe("true");
    expect(inbox.textContent?.replace(/\s+/g, " ").trim()).toBe("Inbox 99+");

    expect(home.classList.contains("axe-tabs__tab--icon-only")).toBe(true);
    expect(home.getAttribute("aria-label")).toBe("Home");

    expect(spam.querySelector<HTMLElement>(".axe-tabs__badge")?.hidden).toBe(true);
    expect(news.querySelector<HTMLElement>(".axe-tabs__badge")?.hidden).toBe(false);
    expect(news.querySelector(".axe-tabs__badge")?.textContent?.trim()).toBe("New");
  });
});
