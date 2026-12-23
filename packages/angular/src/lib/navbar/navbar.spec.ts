import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NEXA_NAVBAR } from "./navbar";

@Component({
  imports: [NEXA_NAVBAR],
  template: `
    <div class="box" style="overflow-y: auto">
      <header nexaNavbar position="sticky" hideOnScroll skipTo="#main" [(open)]="open">
        <a nexaNavbarBrand href="#">Acme</a>
        <nav nexaNavbarNav aria-label="Main" align="end">
          <li><a nexaNavbarLink href="#home" active>Home</a></li>
          <li><a nexaNavbarLink href="#off" disabled>Off</a></li>
        </nav>
        <div nexaNavbarActions><button>Sign in</button></div>
      </header>
    </div>
  `,
})
class Host {
  open = false;
}

describe("NexaNavbar", () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const get = (selector: string) => fixture.nativeElement.querySelector(selector) as HTMLElement;
    return { fixture, get, toggle: get(".nexa-navbar__toggle"), bar: get("header") };
  }
  afterEach(() => (document.body.innerHTML = ""));

  it("has its parts", async () => {
    const { get } = await setup();
    expect(get(".nexa-navbar__skip").getAttribute("href")).toBe("#main");
    expect(get("nav").className).toContain("nexa-navbar__nav--end");
    expect(get("nav > ul > li > a").getAttribute("aria-current")).toBe("page");
    expect(get("[href='#off']").getAttribute("aria-disabled")).toBe("true");
  });

  it("opens its menu; Escape and following a link close it", async () => {
    const { fixture, get, toggle, bar } = await setup();
    toggle.click();
    await fixture.whenStable();
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(bar.className).toContain("nexa-navbar--open");
    get("nav a").dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(fixture.componentInstance.open).toBe(false);
    expect(document.activeElement).toBe(toggle);
    toggle.click();
    await fixture.whenStable();
    get("nav a").click();
    await fixture.whenStable();
    expect(toggle.getAttribute("aria-label")).toBe("Open menu");
  });

  it("hides on the way down", async () => {
    const { get, bar } = await setup();
    const box = get(".box");
    box.scrollTop = 300;
    box.dispatchEvent(new Event("scroll"));
    expect(bar.hasAttribute("data-hidden")).toBe(true);
    box.scrollTop = 100;
    box.dispatchEvent(new Event("scroll"));
    expect(bar.hasAttribute("data-hidden")).toBe(false);
  });
});
