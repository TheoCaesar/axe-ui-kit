import { describe, expect, it } from "vitest";
import { getBadgeClassName, getBadgeIndicator, getBadgeText } from "./badge";

describe("getBadgeClassName", () => {
  it("builds BEM classes", () => {
    expect(getBadgeClassName()).toBe("nexa-badge nexa-badge--subtle nexa-badge--neutral nexa-badge--md");
    expect(getBadgeClassName({ variant: "solid", color: "success", size: "lg", pill: true })).toBe(
      "nexa-badge nexa-badge--solid nexa-badge--success nexa-badge--lg nexa-badge--pill",
    );
  });
});

describe("getBadgeText", () => {
  it("caps numbers and hides zero", () => {
    expect(getBadgeText(5)).toBe("5");
    expect(getBadgeText(120)).toBe("99+");
    expect(getBadgeText(1200, 999)).toBe("999+");
    expect(getBadgeText(0)).toBeNull();
    expect(getBadgeText(0, 99, true)).toBe("0");
    expect(getBadgeText("New")).toBe("New");
    expect(getBadgeText("")).toBeNull();
    expect(getBadgeText(undefined)).toBeNull();
  });
});

describe("getBadgeIndicator", () => {
  it("shows a capped count with floating classes", () => {
    expect(getBadgeIndicator({}, 120)).toEqual({
      text: "99+",
      visible: true,
      className:
        "nexa-badge nexa-badge--solid nexa-badge--danger nexa-badge--sm nexa-badge--floating nexa-badge--top-end",
    });
  });

  it("hides itself for nothing to show or when invisible", () => {
    expect(getBadgeIndicator({}, 0).visible).toBe(false);
    expect(getBadgeIndicator({}, 0).className).toContain("nexa-badge--hidden");
    expect(getBadgeIndicator({ invisible: true }, 3).visible).toBe(false);
    expect(getBadgeIndicator({ showZero: true }, 0).text).toBe("0");
  });

  it("renders a dot without text, on any corner and shape", () => {
    const dot = getBadgeIndicator({
      dot: true,
      placement: "bottom-start",
      overlap: "circular",
      color: "success",
    });
    expect(dot.text).toBeNull();
    expect(dot.visible).toBe(true);
    expect(dot.className).toBe(
      "nexa-badge nexa-badge--solid nexa-badge--success nexa-badge--sm nexa-badge--floating nexa-badge--bottom-start nexa-badge--circular nexa-badge--dot",
    );
  });
});
