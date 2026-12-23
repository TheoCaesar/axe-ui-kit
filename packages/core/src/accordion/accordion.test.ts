import { describe, expect, it, vi } from "vitest";
import {
  getAccordionClassName,
  getAccordionItemState,
  getAccordionPanelAttributes,
  getAccordionTriggerAttributes,
  handleAccordionKeyDown,
  toggleAccordionValue,
} from "./accordion";

describe("toggleAccordionValue", () => {
  it("keeps one item open, or several with multiple", () => {
    expect(toggleAccordionValue([], "a")).toEqual(["a"]);
    expect(toggleAccordionValue(["a"], "b")).toEqual(["b"]);
    expect(toggleAccordionValue(["a"], "b", { multiple: true })).toEqual(["a", "b"]);
    expect(toggleAccordionValue(["a", "b"], "a", { multiple: true })).toEqual(["b"]);
  });
  it("does not close the last item when collapsible is off", () => {
    const open = ["a"];
    expect(toggleAccordionValue(open, "a")).toEqual([]);
    expect(toggleAccordionValue(open, "a", { collapsible: false })).toBe(open);
    expect(toggleAccordionValue(["a", "b"], "a", { multiple: true, collapsible: false })).toEqual(["b"]);
  });
});

describe("accordion attributes", () => {
  const ids = { trigger: "t", panel: "p" };
  it("wires trigger and panel", () => {
    const state = getAccordionItemState(["a"], "a", { collapsible: false });
    expect(state).toEqual({ open: true, disabled: false, locked: true });
    expect(getAccordionTriggerAttributes(state, ids)).toMatchObject({
      "aria-expanded": "true",
      "aria-controls": "p",
      "aria-disabled": "true",
    });
    expect(getAccordionPanelAttributes({ open: false }, ids)).toMatchObject({
      role: "region",
      "aria-labelledby": "t",
      inert: true,
    });
  });
  it("builds the class list", () => {
    expect(getAccordionClassName({ variant: "separated", chevronPosition: "start" })).toBe(
      "nexa-accordion nexa-accordion--separated nexa-accordion--md nexa-accordion--chevron-start",
    );
  });
});

describe("handleAccordionKeyDown", () => {
  it("moves between its own enabled triggers and wraps", () => {
    const root = { querySelectorAll: () => triggers };
    const make = (disabled = false, owner: unknown = root) => ({
      disabled,
      tabIndex: 0,
      closest: () => owner,
      focus: vi.fn(),
    });
    const triggers = [make(), make(true), make(false, {}), make()];
    const press = (key: string, target: unknown) => {
      const event = { key, target, preventDefault: vi.fn() };
      handleAccordionKeyDown(event, root);
      return event;
    };
    press("ArrowDown", triggers[0]);
    expect(triggers[3]!.focus).toHaveBeenCalledTimes(1); // skips the disabled and the nested one
    press("ArrowDown", triggers[3]);
    expect(triggers[0]!.focus).toHaveBeenCalledTimes(1);
    expect(press("a", triggers[0]).preventDefault).not.toHaveBeenCalled();
    expect(press("ArrowDown", {}).preventDefault).not.toHaveBeenCalled();
  });
});
