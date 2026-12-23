import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NexaBadge, NexaBadgeAnchor } from "./badge";

@Component({
  imports: [NexaBadge, NexaBadgeAnchor],
  template: `
    <span nexaBadge variant="solid" color="success" pill>Paid</span>
    <nexa-badge-anchor [content]="count()" [label]="label()" [invisible]="invisible()">
      <button>Inbox</button>
    </nexa-badge-anchor>
    <nexa-badge-anchor dot color="success" overlap="circular" placement="bottom-end"
      ><span>A</span></nexa-badge-anchor
    >
  `,
})
class Host {
  readonly count = signal<number>(150);
  readonly label = signal<string | undefined>(undefined);
  readonly invisible = signal(false);
}

describe("NexaBadge", () => {
  it("styles a standalone label", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const badge = (fixture.nativeElement as HTMLElement).querySelector("[nexaBadge]");
    // Angular merges host classes as a set, so compare without order.
    expect([...(badge?.classList ?? [])].sort()).toEqual([
      "nexa-badge",
      "nexa-badge--md",
      "nexa-badge--pill",
      "nexa-badge--solid",
      "nexa-badge--success",
    ]);
  });
});

describe("NexaBadgeAnchor", () => {
  function indicator(root: HTMLElement, index = 0) {
    return root.querySelectorAll("nexa-badge-anchor")[index]?.querySelector(".nexa-badge--floating");
  }

  it("shows a capped count and reads it as shown", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector("nexa-badge-anchor")?.classList.contains("nexa-badge-anchor")).toBe(true);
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
    expect(root.querySelector(".nexa-badge-anchor__sr")?.textContent).toBe("4 unread messages");
  });

  it("hides for zero and when invisible, and renders dots silently", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.count.set(0);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    expect(indicator(root)?.classList.contains("nexa-badge--hidden")).toBe(true);

    fixture.componentInstance.count.set(2);
    fixture.componentInstance.invisible.set(true);
    fixture.detectChanges();
    expect(indicator(root)?.classList.contains("nexa-badge--hidden")).toBe(true);

    const dot = indicator(root, 1);
    expect(dot?.classList.contains("nexa-badge--dot")).toBe(true);
    expect(dot?.classList.contains("nexa-badge--circular")).toBe(true);
    expect(dot?.getAttribute("aria-hidden")).toBe("true");
  });
});
