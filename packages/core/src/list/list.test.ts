import { describe, expect, it } from "vitest";
import { getListClassName, getListGroupClassName, getListGroupIds, getListItemClassName } from "./list";

describe("getListClassName", () => {
  it("builds BEM classes", () => {
    expect(getListClassName()).toBe("nexa-list nexa-list--plain nexa-list--md");
    expect(getListClassName({ variant: "outline", size: "lg", divided: true, marker: "check" })).toBe(
      "nexa-list nexa-list--outline nexa-list--lg nexa-list--divided nexa-list--marker nexa-list--check",
    );
  });

  it("numbers an ordered list, unless another marker is chosen", () => {
    expect(getListClassName({}, true)).toContain("nexa-list--decimal");
    expect(getListClassName({ marker: undefined }, true)).toContain("nexa-list--decimal");
    expect(getListClassName({ marker: "none" }, true)).not.toContain("nexa-list--marker");
  });
});

describe("rows and groups", () => {
  it("shows the state of a row", () => {
    expect(getListItemClassName()).toBe("nexa-list__item");
    expect(getListItemClassName({ interactive: true, selected: true, disabled: true })).toBe(
      "nexa-list__item nexa-list__item--interactive nexa-list__item--selected nexa-list__item--disabled",
    );
  });

  it("only has an open class when the group can close", () => {
    expect(getListGroupClassName(true, false)).toBe("nexa-list__group");
    expect(getListGroupClassName(true, true)).toBe(
      "nexa-list__group nexa-list__group--collapsible nexa-list__group--open",
    );
    expect(getListGroupClassName(false, true)).toBe("nexa-list__group nexa-list__group--collapsible");
    expect(getListGroupIds("g")).toEqual({ heading: "g-heading", list: "g-list" });
  });
});
