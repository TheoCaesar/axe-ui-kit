import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Timeline, TimelineItem } from "./timeline";

afterEach(cleanup);

describe("<Timeline>", () => {
  it("is a list of events", () => {
    const { container } = render(
      <Timeline>
        <TimelineItem time="09:12" dateTime="2026-12-23T09:12" title="Ordered" color="success">
          Paid by card.
        </TimelineItem>
        <TimelineItem time="Tomorrow" title="Delivery" loading icon={<b />} />
      </Timeline>,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    const [first, second] = Array.from(container.querySelectorAll("li"));
    expect(first?.className).toBe("nexa-timeline__item nexa-timeline__item--success");
    expect(first?.querySelector("time")?.getAttribute("datetime")).toBe("2026-12-23T09:12");
    expect(first?.querySelector(".nexa-timeline__content time")).not.toBeNull();
    expect(first?.querySelector(".nexa-timeline__body")?.textContent).toBe("Paid by card.");
    // Text only people can read is no <time>, and the spinner takes the place of the icon.
    expect(second?.querySelector("time")).toBeNull();
    expect(second?.querySelector(".nexa-timeline__time")?.textContent).toBe("Tomorrow");
    expect(second?.querySelector(".nexa-timeline__spinner")).not.toBeNull();
    expect(second?.querySelector("b")).toBeNull();
  });

  it("can have the time on the other side", () => {
    const { container } = render(
      <Timeline timePosition="opposite">
        <TimelineItem time="09:12" title="Ordered" />
      </Timeline>,
    );
    expect(container.querySelector(".nexa-timeline__opposite")?.textContent).toBe("09:12");
    expect(container.querySelector(".nexa-timeline__content")?.textContent).toBe("Ordered");
  });
});
