import { describe, expect, it, vi } from "vitest";
import { getKbdClassName } from "./kbd/kbd";
import { getLoaderAttributes, getLoaderClassName } from "./loader/loader";
import { focusJumpTarget, getVisuallyHiddenClassName } from "./skip-link/skip-link";
import { getStatusIndicatorClassName, getStatusIndicatorIconPath } from "./status-indicator/status-indicator";
import {
  STORE_BUTTON_STORES,
  STORE_BUTTON_VIEWS,
  getStoreButtonClassName,
} from "./store-button/store-button";

describe("class names", () => {
  it("have the defaults, and a class for each option", () => {
    expect(getKbdClassName()).toBe("nexa-kbd nexa-kbd--md nexa-kbd--raised");
    expect(getKbdClassName({ bordered: true })).toContain("nexa-kbd--bordered");
    expect(getLoaderClassName({ variant: "bars" })).toBe(
      "nexa-loader nexa-loader--bars nexa-loader--md nexa-loader--primary",
    );
    expect(getStatusIndicatorClassName({ color: "success", pulse: true })).toBe(
      "nexa-status nexa-status--plain nexa-status--md nexa-status--success nexa-status--pulse",
    );
    expect(getStoreButtonClassName({ size: "lg" })).toBe(
      "nexa-store-button nexa-store-button--filled nexa-store-button--lg",
    );
    expect(getVisuallyHiddenClassName(true)).toContain("--focusable");
  });
});

describe("loader", () => {
  it("is only decoration without a label", () => {
    expect(getLoaderAttributes("Loading")).toEqual({ role: "status" });
    expect(getLoaderAttributes(null)).toEqual({ "aria-hidden": "true" });
  });
});

describe("status indicator", () => {
  it("has another icon for danger than for success", () => {
    expect(getStatusIndicatorIconPath("danger")).not.toBe(getStatusIndicatorIconPath("success"));
    expect(getStatusIndicatorIconPath("accent")).toBe(getStatusIndicatorIconPath("info"));
  });
});

describe("store button", () => {
  it("knows every store", () => {
    for (const store of STORE_BUTTON_STORES) expect(STORE_BUTTON_VIEWS[store].name).not.toBe("");
  });
});

describe("focusJumpTarget", () => {
  it("makes the target focusable first", () => {
    const target = { tabIndex: -1, hasAttribute: () => false, setAttribute: vi.fn(), focus: vi.fn() };
    expect(focusJumpTarget({ getElementById: (id) => (id === "main" ? target : null) }, "#main")).toBe(true);
    expect(target.setAttribute).toHaveBeenCalledWith("tabindex", "-1");
    expect(target.focus).toHaveBeenCalled();
    expect(focusJumpTarget({ getElementById: () => null }, "/page")).toBe(false);
  });
});
