import { describe, expect, it } from "vitest";
import {
  AVATAR_COLORS,
  getAvatarAttributes,
  getAvatarClassName,
  getAvatarColor,
  getAvatarGroupClassName,
  getAvatarGroupLayout,
  getAvatarInitials,
  getAvatarStatusClassName,
  getAvatarView,
  getInitialAvatarImageState,
} from "./avatar";

describe("getAvatarInitials", () => {
  it("takes the first letters of the first and last word", () => {
    expect(getAvatarInitials("Ada Lovelace")).toBe("AL");
    expect(getAvatarInitials("  grace   brewster murray hopper ")).toBe("GH");
    expect(getAvatarInitials("cher")).toBe("C");
    expect(getAvatarInitials("Émile Zola")).toBe("ÉZ");
    expect(getAvatarInitials("Ada Lovelace", 1)).toBe("A");
    expect(getAvatarInitials("")).toBe("");
    expect(getAvatarInitials(undefined)).toBe("");
  });
});

describe("getAvatarColor", () => {
  it("is stable per name and from the palette", () => {
    expect(getAvatarColor("Ada Lovelace")).toBe(getAvatarColor("  ada lovelace "));
    expect(AVATAR_COLORS).toContain(getAvatarColor("Alan Turing"));
    expect(getAvatarColor("")).toBe("neutral");
    expect(getAvatarColor("x", ["info"])).toBe("info");
  });

  it("never changes the colour of a name, also when there are more colours", () => {
    const names = ["Ada Lovelace", "Alan Turing", "Grace Hopper", "Linus Torvalds"];
    expect(names.map((name) => getAvatarColor(name))).toEqual(["info", "primary", "neutral", "neutral"]);
  });
});

describe("getAvatarView", () => {
  it("prefers the loaded image, then initials, then the icon", () => {
    expect(getAvatarView("Ada", "loaded")).toEqual({ showImage: true, initials: null });
    expect(getAvatarView("Ada Lovelace", "loading")).toEqual({ showImage: false, initials: "AL" });
    expect(getAvatarView("Ada Lovelace", "error")).toEqual({ showImage: false, initials: "AL" });
    expect(getAvatarView(undefined, "none")).toEqual({ showImage: false, initials: null });
    expect(getInitialAvatarImageState("a.png")).toBe("loading");
    expect(getInitialAvatarImageState("")).toBe("none");
  });
});

describe("classes and attributes", () => {
  it("builds classes, resolving the auto colour", () => {
    expect(getAvatarClassName({ color: "info" })).toBe(
      "nexa-avatar nexa-avatar--md nexa-avatar--circle nexa-avatar--info",
    );
    expect(getAvatarClassName({ size: "xl", shape: "square" }, "Ada Lovelace")).toBe(
      `nexa-avatar nexa-avatar--xl nexa-avatar--square nexa-avatar--${getAvatarColor("Ada Lovelace")}`,
    );
    expect(getAvatarStatusClassName("busy")).toBe("nexa-avatar__status nexa-avatar__status--busy");
  });

  it("names the image after the person and the status", () => {
    expect(getAvatarAttributes("Ada Lovelace")).toEqual({ role: "img", "aria-label": "Ada Lovelace" });
    expect(getAvatarAttributes("Ada", "online")["aria-label"]).toBe("Ada, online");
    expect(getAvatarAttributes("Ada", "away", "in a meeting")["aria-label"]).toBe("Ada, in a meeting");
    expect(getAvatarAttributes("  ")).toEqual({ "aria-hidden": "true" });
  });
});

describe("AvatarGroup", () => {
  it("counts the surplus avatar inside max", () => {
    expect(getAvatarGroupLayout(6, 4)).toEqual({ visible: 3, surplus: 3 });
    expect(getAvatarGroupLayout(4, 4)).toEqual({ visible: 4, surplus: 0 });
    expect(getAvatarGroupLayout(5)).toEqual({ visible: 5, surplus: 0 });
    expect(getAvatarGroupLayout(5, 1)).toEqual({ visible: 0, surplus: 5 });
    expect(getAvatarGroupClassName({ spacing: "lg" })).toBe("nexa-avatar-group nexa-avatar-group--lg");
  });
});
