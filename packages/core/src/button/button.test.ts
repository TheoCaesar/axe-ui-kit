import { describe, expect, it, vi } from "vitest";
import {
  BUTTON_DEFAULTS,
  createButtonClickHandler,
  getButtonAttributes,
  getButtonClassName,
  isButtonInert,
  resolveButtonOptions,
} from "./button";

describe("resolveButtonOptions", () => {
  it("applies defaults", () => {
    expect(resolveButtonOptions()).toEqual(BUTTON_DEFAULTS);
  });

  it("ignores explicitly undefined values", () => {
    expect(resolveButtonOptions({ variant: undefined }).variant).toBe("primary");
  });
});

describe("getButtonClassName", () => {
  it("builds BEM classes", () => {
    expect(getButtonClassName()).toBe("nexa-button nexa-button--primary nexa-button--md");
    expect(getButtonClassName({ variant: "ghost", size: "lg", fullWidth: true, loading: true })).toBe(
      "nexa-button nexa-button--ghost nexa-button--lg nexa-button--full-width nexa-button--loading",
    );
  });
});

describe("colour and icon", () => {
  it("adds a class for each, and none by default", () => {
    expect(getButtonClassName({ variant: "secondary", color: "success", iconOnly: true })).toBe(
      "nexa-button nexa-button--secondary nexa-button--md nexa-button--color-success nexa-button--icon-only",
    );
  });

  it("lets the danger variant keep its own colour", () => {
    expect(getButtonClassName({ variant: "danger", color: "success" })).not.toContain("color");
  });
});

describe("getButtonAttributes", () => {
  it("defaults to type=button so forms are not submitted by accident", () => {
    expect(getButtonAttributes()).toEqual({
      type: "button",
      disabled: false,
      "data-variant": "primary",
      "data-size": "md",
    });
  });

  it("marks loading buttons busy but keeps them focusable", () => {
    const attrs = getButtonAttributes({ loading: true });
    expect(attrs.disabled).toBe(false);
    expect(attrs["aria-busy"]).toBe("true");
    expect(attrs["aria-disabled"]).toBe("true");
  });

  it("uses native disabled", () => {
    expect(getButtonAttributes({ disabled: true }).disabled).toBe(true);
  });
});

describe("createButtonClickHandler", () => {
  const event = () => ({ preventDefault: vi.fn() });

  it("calls onClick when interactive", () => {
    const onClick = vi.fn();
    const e = event();
    createButtonClickHandler(() => ({}), onClick)(e);
    expect(onClick).toHaveBeenCalledWith(e);
  });

  it("swallows clicks while loading or disabled", () => {
    const onClick = vi.fn();
    for (const opts of [{ loading: true }, { disabled: true }]) {
      const e = event();
      createButtonClickHandler(() => opts, onClick)(e);
      expect(e.preventDefault).toHaveBeenCalled();
    }
    expect(onClick).not.toHaveBeenCalled();
    expect(isButtonInert({ loading: true })).toBe(true);
  });
});
