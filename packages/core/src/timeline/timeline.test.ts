import { describe, expect, it } from "vitest";
import { getTimelineClassName, getTimelineItemClassName } from "./timeline";

describe("getTimelineClassName", () => {
  it("builds BEM classes", () => {
    expect(getTimelineClassName()).toBe(
      "nexa-timeline nexa-timeline--vertical nexa-timeline--start nexa-timeline--solid nexa-timeline--md nexa-timeline--time-inline",
    );
  });

  it("has no sides when horizontal", () => {
    expect(getTimelineClassName({ orientation: "horizontal", align: "alternate" })).toBe(
      "nexa-timeline nexa-timeline--horizontal nexa-timeline--solid nexa-timeline--md nexa-timeline--time-inline",
    );
  });
});

describe("getTimelineItemClassName", () => {
  it("shows colour, line and icon", () => {
    expect(getTimelineItemClassName()).toBe("nexa-timeline__item nexa-timeline__item--primary");
    expect(getTimelineItemClassName({ color: "success", line: "dashed" }, true)).toBe(
      "nexa-timeline__item nexa-timeline__item--success nexa-timeline__item--line-dashed nexa-timeline__item--icon",
    );
  });

  it("makes room for the spinner", () => {
    expect(getTimelineItemClassName({ loading: true })).toContain("nexa-timeline__item--icon");
  });
});
