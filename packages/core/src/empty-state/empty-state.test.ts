import { describe, expect, it } from "vitest";
import {
  EMPTY_STATE_ICON_PATHS,
  EMPTY_STATE_KINDS,
  getEmptyStateAttributes,
  getEmptyStateClassName,
  getEmptyStateHeadingAttributes,
} from "./empty-state";

describe("EmptyState", () => {
  it("builds BEM classes", () => {
    expect(getEmptyStateClassName()).toBe(
      "nexa-empty-state nexa-empty-state--empty nexa-empty-state--plain nexa-empty-state--md nexa-empty-state--center",
    );
    expect(getEmptyStateClassName({ kind: "error", variant: "dashed", size: "sm", align: "start" })).toBe(
      "nexa-empty-state nexa-empty-state--error nexa-empty-state--dashed nexa-empty-state--sm nexa-empty-state--start",
    );
  });

  it("is only a live region when asked", () => {
    expect(getEmptyStateAttributes()).toEqual({});
    expect(getEmptyStateAttributes({ announce: true })).toEqual({ role: "status" });
  });

  it("has a heading level and an icon per kind", () => {
    expect(getEmptyStateHeadingAttributes()).toEqual({ role: "heading", "aria-level": 3 });
    expect(getEmptyStateHeadingAttributes({ headingLevel: 2 })["aria-level"]).toBe(2);
    for (const kind of EMPTY_STATE_KINDS) expect(EMPTY_STATE_ICON_PATHS[kind]).toMatch(/^M/);
  });
});
