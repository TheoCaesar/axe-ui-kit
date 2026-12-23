import { describe, expect, it } from "vitest";
import {
  getFormFieldClassName,
  getFormFieldControlAttributes,
  getFormFieldErrorText,
  getFormFieldIds,
  getFormFieldRootAttributes,
  showsFormFieldError,
} from "./form-field";

const ids = getFormFieldIds("f");

describe("form field", () => {
  it("builds the class name", () => {
    expect(getFormFieldClassName()).toBe("nexa-form-field nexa-form-field--md nexa-form-field--vertical");
    expect(
      getFormFieldClassName({ size: "lg", orientation: "horizontal", invalid: true, hideLabel: true }),
    ).toBe(
      "nexa-form-field nexa-form-field--lg nexa-form-field--horizontal nexa-form-field--invalid nexa-form-field--hide-label",
    );
  });

  it("describes the control with the text that is visible", () => {
    const parts = { helperText: true, errorText: true };
    expect(getFormFieldControlAttributes({}, ids, parts)["aria-describedby"]).toBe("f-helper");
    expect(getFormFieldControlAttributes({ invalid: true }, ids, parts)).toMatchObject({
      id: "f-control",
      "aria-invalid": "true",
      "aria-describedby": "f-error",
    });
    // Invalid without a text of its own keeps the helper text.
    expect(showsFormFieldError({ invalid: true }, { helperText: true })).toBe(false);
    expect(
      getFormFieldControlAttributes({ invalid: true }, ids, { helperText: true })["aria-describedby"],
    ).toBe("f-helper");
    expect(getFormFieldControlAttributes({}, ids)["aria-describedby"]).toBeUndefined();
  });

  it("gives the root a role only for a group", () => {
    expect(getFormFieldRootAttributes({}, ids, { label: true })).toEqual({});
    expect(getFormFieldRootAttributes({ group: true }, ids, { label: true, helperText: true })).toMatchObject(
      {
        role: "group",
        "aria-labelledby": "f-label",
        "aria-describedby": "f-helper",
      },
    );
  });

  it("finds the text of the first error", () => {
    const texts = { required: "Fill this in", email: "Not an email address" };
    expect(getFormFieldErrorText({ email: true, required: true }, texts)).toBe("Fill this in");
    expect(getFormFieldErrorText({ email: true }, texts)).toBe("Not an email address");
    expect(getFormFieldErrorText({ other: true }, texts)).toBeUndefined();
    expect(getFormFieldErrorText(null, texts)).toBeUndefined();
  });
});
