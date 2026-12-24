import { describe, expect, it } from "vitest";
import { getLinkAttributes, getLinkClassName } from "./link";

describe("link", () => {
  it("builds classes", () => {
    expect(getLinkClassName()).toBe("nexa-link nexa-link--primary nexa-link--underline-always");
    expect(getLinkClassName({ color: "inherit", underline: "hover", disabled: true })).toBe(
      "nexa-link nexa-link--inherit nexa-link--underline-hover nexa-link--disabled",
    );
  });

  it("keeps a new tab away from this page", () => {
    expect(getLinkAttributes({ href: "/a" }, { external: true })).toMatchObject({
      href: "/a",
      target: "_blank",
      rel: "noopener noreferrer",
    });
    expect(getLinkAttributes({ href: "/a", target: "_blank" }).rel).toBe("noopener noreferrer");
    expect(getLinkAttributes({ href: "/a" }).rel).toBeUndefined();
  });

  it("goes nowhere when it is off", () => {
    expect(getLinkAttributes({ href: "/a" }, { disabled: true })).toMatchObject({
      href: undefined,
      role: "link",
      "aria-disabled": "true",
    });
  });
});
