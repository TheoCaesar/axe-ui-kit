import { describe, expect, it } from "vitest";
import {
  getPopoverAttributes,
  getPopoverClassName,
  getPopoverIds,
  getPopoverTriggerAttributes,
} from "./popover";

const ids = getPopoverIds("p");

describe("popover", () => {
  it("builds class names", () => {
    expect(getPopoverClassName()).toBe("nexa-popover nexa-popover--md");
    expect(getPopoverClassName({ size: "auto", matchTriggerWidth: true, showCloseButton: true })).toBe(
      "nexa-popover nexa-popover--auto nexa-popover--match-trigger nexa-popover--closable",
    );
  });
  it("is a non-modal dialog labelled by the parts that exist", () => {
    const plain = getPopoverAttributes({}, ids);
    expect(plain.role).toBe("dialog");
    expect(plain["aria-modal"]).toBeUndefined();
    expect(plain["aria-labelledby"]).toBeUndefined();
    const full = getPopoverAttributes({ modal: true }, ids, { title: true, description: true });
    expect(full["aria-modal"]).toBe("true");
    expect(full["aria-labelledby"]).toBe("p-title");
    expect(full["aria-describedby"]).toBe("p-description");
  });
  it("describes the trigger", () => {
    expect(getPopoverTriggerAttributes(true, ids)["aria-controls"]).toBe("p-content");
    expect(getPopoverTriggerAttributes(false, ids)["aria-controls"]).toBeUndefined();
  });
});
