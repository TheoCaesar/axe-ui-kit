import { describe, expect, it } from "vitest";
import { getButtonGroupClassName, getGroupedButtonOptions } from "./button-group";

describe("button group", () => {
  it("makes class names", () => {
    expect(getButtonGroupClassName({ variant: "ghost", orientation: undefined })).toBe(
      "nexa-button-group nexa-button-group--horizontal nexa-button-group--attached",
    );
    expect(getButtonGroupClassName({ orientation: "vertical", attached: false, fullWidth: true })).toBe(
      "nexa-button-group nexa-button-group--vertical nexa-button-group--full-width",
    );
  });

  it("lets a button choose before the group does", () => {
    const group = { variant: "secondary", size: "sm", disabled: true } as const;
    expect(getGroupedButtonOptions({ variant: "danger", loading: true, disabled: false }, group)).toEqual({
      variant: "danger",
      color: undefined,
      size: "sm",
      loading: true,
      disabled: true,
    });
    expect(getGroupedButtonOptions({ size: "lg" }, null)).toEqual({ size: "lg" });
  });
});
