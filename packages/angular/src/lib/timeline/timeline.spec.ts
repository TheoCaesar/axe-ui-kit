import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import type { TimelineTimePosition } from "@nexa-ui/core";
import { NEXA_TIMELINE } from "./timeline";

@Component({
  imports: [NEXA_TIMELINE],
  template: `
    <ol nexaTimeline [timePosition]="position()">
      <li nexaTimelineItem time="09:12" dateTime="2026-12-23T09:12" itemTitle="Ordered" color="success">
        <i nexaTimelineIcon></i>Paid by card.
      </li>
      <li nexaTimelineItem time="Tomorrow" itemTitle="Delivery" loading></li>
    </ol>
  `,
})
class Host {
  readonly position = signal<TimelineTimePosition>("inline");
}

describe("NexaTimeline", () => {
  it("shows events with their time on either side", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const [first, second] = Array.from(root.querySelectorAll("li"));
    expect(first?.classList.contains("nexa-timeline__item--success")).toBe(true);
    expect(first?.classList.contains("nexa-timeline__item--icon")).toBe(true);
    expect(first?.querySelector(".nexa-timeline__dot i")).not.toBeNull();
    expect(first?.querySelector("time")?.getAttribute("datetime")).toBe("2026-12-23T09:12");
    expect(first?.querySelector(".nexa-timeline__body")?.textContent?.trim()).toBe("Paid by card.");
    expect(second?.querySelector("time")).toBeNull();
    expect(second?.querySelector(".nexa-timeline__content .nexa-timeline__time")?.textContent).toBe(
      "Tomorrow",
    );
    expect(second?.querySelector(".nexa-timeline__spinner")).not.toBeNull();

    fixture.componentInstance.position.set("opposite");
    fixture.detectChanges();
    expect(first?.querySelector(".nexa-timeline__opposite")?.textContent).toBe("09:12");
    expect(first?.querySelector(".nexa-timeline__content .nexa-timeline__time")).toBeNull();
  });
});
