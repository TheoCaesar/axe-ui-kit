import { describe, expect, it } from "vitest";
import {
  getRadioClassName,
  getRadioGroupAttributes,
  getRadioGroupClassName,
  getRadioGroupIds,
  getRadioIds,
  getRadioInputAttributes,
  isRadioChecked,
  isRadioGroupLocked,
  shouldBlockRadioKey,
} from "./radio";

const groupIds = getRadioGroupIds("g");

describe("getRadioGroupClassName", () => {
  it("builds BEM classes", () => {
    expect(getRadioGroupClassName()).toBe(
      "nexa-radio-group nexa-radio-group--solid nexa-radio-group--md nexa-radio-group--vertical",
    );
    expect(
      getRadioGroupClassName({
        variant: "outline",
        size: "lg",
        orientation: "horizontal",
        labelPosition: "start",
        disabled: true,
        readOnly: true,
        invalid: true,
      }),
    ).toBe(
      "nexa-radio-group nexa-radio-group--outline nexa-radio-group--lg nexa-radio-group--horizontal nexa-radio-group--label-start nexa-radio-group--disabled nexa-radio-group--readonly nexa-radio-group--invalid",
    );
  });
});

describe("getRadioGroupAttributes", () => {
  it("is a labelled radiogroup", () => {
    expect(getRadioGroupAttributes({}, groupIds, { label: true })).toEqual({
      role: "radiogroup",
      "aria-orientation": "vertical",
      "aria-labelledby": "g-label",
    });
  });

  it("describes and flags state", () => {
    const attrs = getRadioGroupAttributes(
      { required: true, invalid: true, disabled: true, readOnly: true },
      groupIds,
      { helperText: true, errorText: true },
    );
    expect(attrs["aria-describedby"]).toBe("g-error");
    expect(attrs["aria-required"]).toBe("true");
    expect(attrs["aria-invalid"]).toBe("true");
    expect(attrs["aria-disabled"]).toBe("true");
    expect(attrs["aria-readonly"]).toBe("true");
    expect(getRadioGroupAttributes({}, groupIds, { helperText: true })["aria-describedby"]).toBe("g-helper");
  });
});

describe("radios", () => {
  const item = { value: "Next day", selected: "Next day", name: "shipping" };

  it("makes id-safe ids", () => {
    expect(getRadioIds("g", "Next day")).toEqual({
      input: "g-radio-Next-day",
      description: "g-radio-Next-day-description",
    });
  });

  it("maps the selection onto the native radio", () => {
    const ids = getRadioIds("g", item.value);
    expect(getRadioInputAttributes({ required: true }, item, ids, { description: true })).toEqual({
      id: "g-radio-Next-day",
      type: "radio",
      name: "shipping",
      value: "Next day",
      checked: true,
      disabled: false,
      required: true,
      "aria-describedby": "g-radio-Next-day-description",
    });
    expect(getRadioInputAttributes({}, { ...item, selected: "x", disabled: true }, ids).disabled).toBe(true);
    expect(getRadioInputAttributes({ disabled: true }, item, ids).disabled).toBe(true);
  });

  it("knows when it is checked", () => {
    expect(isRadioChecked(item)).toBe(true);
    expect(isRadioChecked({ value: "a", selected: null })).toBe(false);
    expect(getRadioClassName({}, item)).toBe("nexa-radio nexa-radio--checked");
    expect(getRadioClassName({ disabled: true }, { ...item, selected: null })).toBe(
      "nexa-radio nexa-radio--disabled",
    );
  });
});

describe("read-only", () => {
  it("blocks selecting keys only when read-only", () => {
    expect(shouldBlockRadioKey("ArrowDown", { readOnly: true })).toBe(true);
    expect(shouldBlockRadioKey(" ", { readOnly: true })).toBe(true);
    expect(shouldBlockRadioKey("Tab", { readOnly: true })).toBe(false);
    expect(shouldBlockRadioKey("ArrowDown")).toBe(false);
    expect(isRadioGroupLocked({ readOnly: true })).toBe(true);
    expect(isRadioGroupLocked()).toBe(false);
  });
});
