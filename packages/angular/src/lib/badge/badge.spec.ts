import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { AxeBadge, AxeBadgeAnchor } from "./badge";

@Component({
  imports: [AxeBadge, AxeBadgeAnchor],
  template: `
    <span axeBadge variant="solid" color="success" pill>Paid</span>
    <axe-badge-anchor [content]="count()" [label]="label()" [invisible]="invisible()">
      <button>Inbox</button>
    </axe-badge-anchor>
    <axe-badge-anchor dot color="success" overlap="circular" placement="bottom-end"
      ><span>A</span></axe-badge-anchor
    >
  `,
})
class Host {
  readonly count = signal<number>(150);
  readonly label = signal<string | undefined>(undefined);
  readonly invisible = signal(false);
}

describe("AxeBadge", () => {
  it("styles a standalone label", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const badge = (fixture.nativeElement as HTMLElement).querySelector("[axeBadge]");
    // Angular merges host classes as a set, so compare without order.
    expect([...(badge?.classList ?? [])].sort()).toEqual([
      "axe-badge",
      "axe-badge--md",
      "axe-badge--pill",
      "axe-badge--solid",
      "axe-badge--success",
    ]);
  });
});

describe("AxeBadgeAnchor", () => {
  function indicator(root: HTMLElement, index = 0) {
    return root.querySelectorAll("axe-badge-anchor")[index]?.querySelector(".axe-badge--floating");
  }

  it("shows a capped count and reads it as shown", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector("axe-badge-anchor")?.classList.contains("axe-badge-anchor")).toBe(true);
    expect(indicator(root)?.textContent?.trim()).toBe("99+");
    expect(indicator(root)?.getAttribute("aria-hidden")).toBeNull();
  });

  it("reads the label instead of the number", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.count.set(4);
    fixture.componentInstance.label.set("4 unread messages");
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    expect(indicator(root)?.getAttribute("aria-hidden")).toBe("true");
    expect(root.querySelector(".axe-badge-anchor__sr")?.textContent).toBe("4 unread messages");
  });

  it("hides for zero and when invisible, and renders dots silently", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.count.set(0);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    expect(indicator(root)?.classList.contains("axe-badge--hidden")).toBe(true);

    fixture.componentInstance.count.set(2);
    fixture.componentInstance.invisible.set(true);
    fixture.detectChanges();
    expect(indicator(root)?.classList.contains("axe-badge--hidden")).toBe(true);

    const dot = indicator(root, 1);
    expect(dot?.classList.contains("axe-badge--dot")).toBe(true);
    expect(dot?.classList.contains("axe-badge--circular")).toBe(true);
    expect(dot?.getAttribute("aria-hidden")).toBe("true");
  });
});
