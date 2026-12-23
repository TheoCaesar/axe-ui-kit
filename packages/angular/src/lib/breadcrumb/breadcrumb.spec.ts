import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NEXA_BREADCRUMB, type BreadcrumbItemClick } from "./breadcrumb";

@Component({
  imports: [NEXA_BREADCRUMB],
  template: `
    <nexa-breadcrumb class="all" [items]="items" separator="slash" (itemClick)="onClick($event)" />
    <nexa-breadcrumb class="menu" [items]="items" maxItems="3" />
    <nexa-breadcrumb class="expand" [items]="items" maxItems="3" collapseMode="expand">
      <ng-template nexaBreadcrumbLabel let-item let-current="current"
        >{{ item.label }}{{ current ? "!" : "" }}</ng-template
      >
      <ng-template nexaBreadcrumbSeparator><b>*</b></ng-template>
    </nexa-breadcrumb>
  `,
})
class Host {
  readonly items = ["Home", "Shop", "Shoes", "Running", "Runner"].map((label) => ({
    label,
    href: `#${label}`,
  }));
  last = "";
  onClick({ item, event }: BreadcrumbItemClick) {
    event.preventDefault();
    this.last = item.label;
  }
}

describe("NexaBreadcrumb", () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const get = <T extends HTMLElement>(selector: string) =>
      fixture.nativeElement.querySelector(selector) as T;
    return { fixture, get };
  }
  afterEach(() => (document.body.innerHTML = ""));

  it("links to every page except the current one", async () => {
    const { fixture, get } = await setup();
    const nav = get(".all");
    expect(nav.getAttribute("role")).toBe("navigation");
    expect(nav.querySelectorAll("a")).toHaveLength(4);
    expect(nav.querySelector("[aria-current=page]")?.textContent?.trim()).toBe("Runner");
    expect(nav.querySelector(".nexa-breadcrumb__separator")?.textContent?.trim()).toBe("/");
    nav.querySelectorAll("a")[1]!.click();
    expect(fixture.componentInstance.last).toBe("Shop");
  });

  it("puts hidden pages in a menu", async () => {
    const { fixture, get } = await setup();
    expect(get(".menu").textContent).not.toContain("Shoes");
    get(".menu .nexa-breadcrumb__more").click();
    await fixture.whenStable();
    const links = document.querySelectorAll("[role=menu] a");
    expect([...links].map((a) => a.getAttribute("href"))).toEqual(["#Shop", "#Shoes"]);
  });

  it("can show them in place, with your own templates", async () => {
    const { fixture, get } = await setup();
    get(".expand .nexa-breadcrumb__more").click();
    await fixture.whenStable();
    expect(get(".expand").querySelectorAll("a")).toHaveLength(4);
    expect(document.activeElement?.textContent?.trim()).toBe("Shop");
    expect(get(".expand [aria-current]").textContent?.trim()).toBe("Runner!");
    expect(get(".expand").querySelectorAll("b")).toHaveLength(4);
  });
});
