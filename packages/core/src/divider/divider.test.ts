import { describe, expect, it } from "vitest";
import { getDividerAttributes, getDividerClassName } from "./divider";

describe("getDividerClassName", () => {
  it("only has classes for what is not the default", () => {
    expect(getDividerClassName()).toBe(
      "nexa-divider nexa-divider--horizontal nexa-divider--solid nexa-divider--sm",
    );
    expect(
      getDividerClassName({
        variant: "dashed",
        size: "lg",
        spacing: "md",
        inset: "both",
        labelPosition: "end",
      }),
    ).toBe(
      "nexa-divider nexa-divider--horizontal nexa-divider--dashed nexa-divider--lg nexa-divider--spacing-md nexa-divider--inset-both",
    );
  });

  it("places a label", () => {
    expect(getDividerClassName({ labelPosition: "start" }, true)).toContain(
      "nexa-divider--labelled nexa-divider--label-start",
    );
  });
});

describe("getDividerAttributes", () => {
  it("is a separator, with its direction when that is vertical", () => {
    expect(getDividerAttributes()).toEqual({ role: "separator" });
    expect(getDividerAttributes({ orientation: "vertical" })).toEqual({
      role: "separator",
      "aria-orientation": "vertical",
    });
  });

  it("is hidden when decorative, and never hides a label", () => {
    expect(getDividerAttributes({ decorative: true })).toEqual({ role: "none" });
    expect(getDividerAttributes({}, true)).toEqual({});
    expect(getDividerAttributes({ decorative: true }, true)).toEqual({});
  });
});
