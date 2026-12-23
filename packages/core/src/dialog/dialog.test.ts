import { describe, expect, it } from "vitest";
import {
  dialogStack,
  getDialogAttributes,
  getDialogClassName,
  getDialogIds,
  getDialogOverlayClassName,
  getDialogTriggerAttributes,
  shouldCloseOnBackdrop,
  shouldCloseOnEscape,
} from "./dialog";

const ids = getDialogIds("d");

describe("class names", () => {
  it("builds overlay and panel classes", () => {
    expect(getDialogOverlayClassName()).toBe(
      "nexa-dialog-overlay nexa-dialog-overlay--center nexa-dialog-overlay--scroll-inside",
    );
    expect(getDialogOverlayClassName({ placement: "top", scrollBehavior: "outside", modal: false })).toBe(
      "nexa-dialog-overlay nexa-dialog-overlay--top nexa-dialog-overlay--scroll-outside nexa-dialog-overlay--modeless",
    );
    expect(getDialogClassName({ size: "xl" })).toBe("nexa-dialog nexa-dialog--xl");
  });
});

describe("getDialogAttributes", () => {
  it("labels the dialog only with parts that exist", () => {
    expect(getDialogAttributes({}, ids)).toEqual({
      id: "d-content",
      role: "dialog",
      tabIndex: -1,
      "aria-modal": "true",
      "data-state": "open",
    });
    const attrs = getDialogAttributes({ role: "alertdialog", modal: false }, ids, {
      title: true,
      description: true,
    });
    expect(attrs.role).toBe("alertdialog");
    expect(attrs["aria-modal"]).toBeUndefined();
    expect(attrs["aria-labelledby"]).toBe("d-title");
    expect(attrs["aria-describedby"]).toBe("d-description");
  });

  it("describes the trigger", () => {
    expect(getDialogTriggerAttributes(false, ids)).toEqual({
      "aria-haspopup": "dialog",
      "aria-expanded": "false",
      "aria-controls": undefined,
    });
    expect(getDialogTriggerAttributes(true, ids)["aria-controls"]).toBe("d-content");
  });
});

describe("closing rules", () => {
  it("closes on Escape only when topmost and allowed", () => {
    expect(shouldCloseOnEscape("Escape", {}, true)).toBe(true);
    expect(shouldCloseOnEscape("Escape", {}, false)).toBe(false);
    expect(shouldCloseOnEscape("Escape", { closeOnEscape: false }, true)).toBe(false);
    expect(shouldCloseOnEscape("Enter", {}, true)).toBe(false);
  });

  it("closes on backdrop only when press started and ended on the overlay", () => {
    const overlay = {};
    const panel = {};
    expect(shouldCloseOnBackdrop({}, overlay, overlay, overlay)).toBe(true);
    expect(shouldCloseOnBackdrop({}, overlay, panel, overlay)).toBe(false);
    expect(shouldCloseOnBackdrop({ closeOnBackdropClick: false }, overlay, overlay, overlay)).toBe(false);
    expect(shouldCloseOnBackdrop({ modal: false }, overlay, overlay, overlay)).toBe(false);
  });
});

describe("dialogStack", () => {
  it("tracks the topmost dialog", () => {
    dialogStack.push("a");
    dialogStack.push("b");
    expect(dialogStack.isTopmost("b")).toBe(true);
    expect(dialogStack.isTopmost("a")).toBe(false);
    dialogStack.remove("b");
    expect(dialogStack.isTopmost("a")).toBe(true);
    dialogStack.remove("a");
    expect(dialogStack.size).toBe(0);
  });
});
