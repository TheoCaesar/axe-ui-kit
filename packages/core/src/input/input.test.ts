import { describe, expect, it } from "vitest";
import {
  getInputClassName,
  getInputCountText,
  getInputIds,
  getInputKeyAction,
  getInputNativeAttributes,
  isInputClearVisible,
  resolveInputOptions,
  showsInputError,
} from "./input";

const ids = getInputIds("f");

describe("resolveInputOptions", () => {
  it("applies defaults and ignores undefined", () => {
    expect(resolveInputOptions({ size: undefined }).size).toBe("md");
    expect(resolveInputOptions().variant).toBe("outline");
  });
});

describe("getInputClassName", () => {
  it("builds BEM classes", () => {
    expect(getInputClassName()).toBe("nexa-input nexa-input--outline nexa-input--md");
    expect(
      getInputClassName({ variant: "filled", size: "lg", invalid: true, disabled: true, readOnly: true }),
    ).toBe(
      "nexa-input nexa-input--filled nexa-input--lg nexa-input--invalid nexa-input--disabled nexa-input--readonly",
    );
  });
});

describe("getInputNativeAttributes", () => {
  it("links the helper text", () => {
    expect(getInputNativeAttributes({}, ids, { helperText: true })).toEqual({
      id: "f-input",
      disabled: false,
      readOnly: false,
      required: false,
      "aria-describedby": "f-helper",
    });
  });

  it("swaps helper for error text when invalid", () => {
    const attrs = getInputNativeAttributes({ invalid: true }, ids, { helperText: true, errorText: true });
    expect(attrs["aria-invalid"]).toBe("true");
    expect(attrs["aria-describedby"]).toBe("f-error");
  });

  it("keeps the helper when invalid without error text", () => {
    const attrs = getInputNativeAttributes({ invalid: true }, ids, { helperText: true });
    expect(attrs["aria-describedby"]).toBe("f-helper");
    expect(showsInputError({ invalid: true }, { helperText: true })).toBe(false);
  });

  it("adds the counter and busy state", () => {
    const attrs = getInputNativeAttributes({ showCount: true, loading: true }, ids, { count: true });
    expect(attrs["aria-describedby"]).toBe("f-count");
    expect(attrs["aria-busy"]).toBe("true");
  });
});

describe("clearing", () => {
  it("shows the clear button only when it can do something", () => {
    expect(isInputClearVisible({ clearable: true }, "a")).toBe(true);
    expect(isInputClearVisible({ clearable: true }, "")).toBe(false);
    expect(isInputClearVisible({ clearable: true, disabled: true }, "a")).toBe(false);
    expect(isInputClearVisible({ clearable: true, readOnly: true }, "a")).toBe(false);
    expect(isInputClearVisible({}, "a")).toBe(false);
  });

  it("clears on Escape", () => {
    expect(getInputKeyAction("Escape", { clearable: true }, "a")).toBe("clear");
    expect(getInputKeyAction("Escape", {}, "a")).toBeNull();
    expect(getInputKeyAction("a", { clearable: true }, "a")).toBeNull();
  });
});

describe("getInputCountText", () => {
  it("formats the counter", () => {
    expect(getInputCountText("abc", 10)).toBe("3 / 10");
    expect(getInputCountText(null, 5)).toBe("0 / 5");
    expect(getInputCountText("abc", undefined)).toBeNull();
  });
});
