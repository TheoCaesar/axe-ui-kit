import { describe, expect, it } from "vitest";
import { getTooltipClassName, getTooltipTriggerAttributes } from "./tooltip";

describe("tooltip", () => {
  it("builds class names", () => {
    expect(getTooltipClassName()).toBe("nexa-tooltip nexa-tooltip--inverse nexa-tooltip--md");
    expect(getTooltipClassName({ variant: "surface", size: "sm", interactive: false })).toBe(
      "nexa-tooltip nexa-tooltip--surface nexa-tooltip--sm nexa-tooltip--passive",
    );
  });
  it("describes the trigger while open, keeping other descriptions", () => {
    expect(getTooltipTriggerAttributes({}, { id: "t", open: false })).toEqual({});
    expect(getTooltipTriggerAttributes({}, { id: "t", open: true, describedBy: "hint" })).toEqual({
      "aria-describedby": "hint t",
    });
  });
  it("names the trigger, with text even while closed", () => {
    const label = { relationship: "label" } as const;
    expect(getTooltipTriggerAttributes(label, { id: "t", open: false, text: "Delete" })).toEqual({
      "aria-label": "Delete",
    });
    expect(getTooltipTriggerAttributes(label, { id: "t", open: true })).toEqual({ "aria-labelledby": "t" });
  });
});
