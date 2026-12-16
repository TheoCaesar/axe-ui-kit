import { describe, expect, it } from "vitest";
import {
  getCheckboxClassName,
  getCheckboxDataState,
  getCheckboxIds,
  getCheckboxInputAttributes,
  getGroupCheckedState,
  getNextCheckedState,
  isCheckboxLocked,
} from "./checkbox";

const ids = getCheckboxIds("c");

describe("getCheckboxClassName", () => {
  it("builds BEM classes from options and state", () => {
    expect(getCheckboxClassName()).toBe("axe-checkbox axe-checkbox--solid axe-checkbox--md");
    expect(
      getCheckboxClassName({ checked: true, size: "lg", variant: "outline", labelPosition: "start" }),
    ).toBe(
      "axe-checkbox axe-checkbox--outline axe-checkbox--lg axe-checkbox--label-start axe-checkbox--checked",
    );
    expect(getCheckboxClassName({ checked: "indeterminate", disabled: true, invalid: true })).toBe(
      "axe-checkbox axe-checkbox--solid axe-checkbox--md axe-checkbox--indeterminate axe-checkbox--disabled axe-checkbox--invalid",
    );
  });
});

describe("getCheckboxInputAttributes", () => {
  it("maps checked state onto native properties", () => {
    expect(getCheckboxInputAttributes({ checked: true }, ids)).toEqual({
      id: "c-input",
      type: "checkbox",
      checked: true,
      indeterminate: false,
      disabled: false,
      required: false,
    });
    const mixed = getCheckboxInputAttributes({ checked: "indeterminate" }, ids);
    expect(mixed.checked).toBe(false);
    expect(mixed.indeterminate).toBe(true);
    expect(mixed["aria-checked"]).toBe("mixed");
  });

  it("describes with helper or error text", () => {
    expect(getCheckboxInputAttributes({}, ids, { helperText: true })["aria-describedby"]).toBe("c-helper");
    const invalid = getCheckboxInputAttributes({ invalid: true }, ids, { helperText: true, errorText: true });
    expect(invalid["aria-describedby"]).toBe("c-error");
    expect(invalid["aria-invalid"]).toBe("true");
  });

  it("marks read-only", () => {
    expect(getCheckboxInputAttributes({ readOnly: true }, ids)["aria-readonly"]).toBe("true");
    expect(isCheckboxLocked({ readOnly: true })).toBe(true);
    expect(isCheckboxLocked({ disabled: true })).toBe(true);
    expect(isCheckboxLocked()).toBe(false);
  });
});

describe("state helpers", () => {
  it("toggles, and indeterminate becomes checked", () => {
    expect(getNextCheckedState(false)).toBe(true);
    expect(getNextCheckedState(true)).toBe(false);
    expect(getNextCheckedState("indeterminate")).toBe(true);
  });

  it("names data states", () => {
    expect(getCheckboxDataState(undefined)).toBe("unchecked");
    expect(getCheckboxDataState("indeterminate")).toBe("indeterminate");
  });

  it("derives a select-all state", () => {
    expect(getGroupCheckedState([])).toBe(false);
    expect(getGroupCheckedState([false, false])).toBe(false);
    expect(getGroupCheckedState([true, false])).toBe("indeterminate");
    expect(getGroupCheckedState([true, true])).toBe(true);
  });
});
