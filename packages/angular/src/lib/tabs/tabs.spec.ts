import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import type { TabsActivationMode, TabsOrientation, TextDirection } from "@nexa-ui/core";
import { NEXA_TABS } from "./tabs";

@Component({
  imports: [NEXA_TABS],
  template: `
    <nexa-tabs
      [(value)]="value"
      [activationMode]="mode()"
      [orientation]="orientation()"
      [dir]="dir()"
      [loop]="loop()"
    >
      <div nexaTabList aria-label="Settings">
        <button nexaTab value="account">Account</button>
        <button nexaTab value="billing" disabled>Billing</button>
        <button nexaTab value="password">Password</button>
        <button nexaTab value="team">Team</button>
      </div>
      <div nexaTabPanel value="account">Account panel</div>
      <div nexaTabPanel value="billing">Billing panel</div>
      <div nexaTabPanel value="password">Password panel</div>
      <div nexaTabPanel value="team">Team panel</div>
    </nexa-tabs>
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

describe("NexaTabs", () => {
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
  imports: [NEXA_TABS],
  template: `
    <nexa-tabs iconPosition="top">
      <div nexaTabList aria-label="Mail">
        <button nexaTab value="inbox">
          <svg nexaTabIcon></svg>Inbox<span nexaTabBadge [count]="120"></span>
        </button>
        <button nexaTab value="home" iconOnly aria-label="Home"><svg nexaTabIcon></svg></button>
        <button nexaTab value="spam">Spam<span nexaTabBadge [count]="0"></span></button>
        <button nexaTab value="news">News<span nexaTabBadge>New</span></button>
      </div>
    </nexa-tabs>
  `,
})
class IconHost {}

describe("NexaTab icons and badges", () => {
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

    expect(root.querySelector("nexa-tabs")?.classList.contains("nexa-tabs--icon-top")).toBe(true);
    const icon = inbox.querySelector("svg");
    expect(icon?.classList.contains("nexa-tabs__icon")).toBe(true);
    expect(icon?.getAttribute("aria-hidden")).toBe("true");
    expect(inbox.textContent?.replace(/\s+/g, " ").trim()).toBe("Inbox 99+");

    expect(home.classList.contains("nexa-tabs__tab--icon-only")).toBe(true);
    expect(home.getAttribute("aria-label")).toBe("Home");

    expect(spam.querySelector<HTMLElement>(".nexa-tabs__badge")?.hidden).toBe(true);
    expect(news.querySelector<HTMLElement>(".nexa-tabs__badge")?.hidden).toBe(false);
    expect(news.querySelector(".nexa-tabs__badge")?.textContent?.trim()).toBe("New");
  });
});
