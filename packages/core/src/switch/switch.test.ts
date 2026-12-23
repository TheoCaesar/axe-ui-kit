import { describe, expect, it } from "vitest";
import {
  getSwitchClassName,
  getSwitchDataState,
  getSwitchIds,
  getSwitchInputAttributes,
  getSwitchKeyAction,
  isSwitchLocked,
  showsSwitchError,
} from "./switch";

const ids = getSwitchIds("s");

describe("getSwitchClassName", () => {
  it("builds BEM classes from options", () => {
    expect(getSwitchClassName()).toBe("nexa-switch nexa-switch--md");
    expect(
      getSwitchClassName({
        size: "lg",
        color: "success",
        labelPosition: "start",
        checked: true,
        showIcons: true,
      }),
    ).toBe(
      "nexa-switch nexa-switch--lg nexa-switch--success nexa-switch--label-start nexa-switch--checked nexa-switch--icons",
    );
    expect(getSwitchClassName({ disabled: true, readOnly: true, invalid: true, loading: true })).toBe(
      "nexa-switch nexa-switch--md nexa-switch--disabled nexa-switch--readonly nexa-switch--invalid nexa-switch--loading",
    );
  });
});

describe("getSwitchInputAttributes", () => {
  it("is a checkbox with the switch role", () => {
    expect(getSwitchInputAttributes({ checked: true }, ids)).toEqual({
      id: "s-input",
      type: "checkbox",
      role: "switch",
      checked: true,
      disabled: false,
      required: false,
      "aria-checked": "true",
    });
  });

  it("adds state attributes and the description", () => {
    const attrs = getSwitchInputAttributes({ readOnly: true, invalid: true, loading: true }, ids, {
      helperText: true,
      errorText: true,
    });
    expect(attrs["aria-readonly"]).toBe("true");
    expect(attrs["aria-invalid"]).toBe("true");
    expect(attrs["aria-busy"]).toBe("true");
    expect(attrs["aria-describedby"]).toBe("s-error");
    expect(getSwitchInputAttributes({}, ids, { helperText: true })["aria-describedby"]).toBe("s-helper");
  });
});

describe("helpers", () => {
  it("locks while disabled, read-only or loading", () => {
    expect(isSwitchLocked()).toBe(false);
    expect(isSwitchLocked({ disabled: true })).toBe(true);
    expect(isSwitchLocked({ readOnly: true })).toBe(true);
    expect(isSwitchLocked({ loading: true })).toBe(true);
  });

  it("maps Enter to toggle", () => {
    expect(getSwitchKeyAction("Enter")).toBe("toggle");
    expect(getSwitchKeyAction(" ")).toBeNull();
  });

  it("names states and shows errors only when invalid", () => {
    expect(getSwitchDataState(true)).toBe("checked");
    expect(getSwitchDataState(undefined)).toBe("unchecked");
    expect(showsSwitchError({ invalid: true }, { errorText: true })).toBe(true);
    expect(showsSwitchError({}, { errorText: true })).toBe(false);
  });
});
