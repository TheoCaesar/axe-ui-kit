import { describe, expect, it } from "vitest";
import { formatShortcut, matchesShortcut } from "./shortcut";

const press = (
  key: string,
  mods: Partial<Record<"ctrlKey" | "metaKey" | "shiftKey" | "altKey", boolean>> = {},
) => ({
  key,
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
  altKey: false,
  ...mods,
});

describe("matchesShortcut", () => {
  it("reads mod as Ctrl, or as ⌘ on a Mac", () => {
    expect(matchesShortcut(press("k", { ctrlKey: true }), "mod+k", false)).toBe(true);
    expect(matchesShortcut(press("k", { metaKey: true }), "mod+k", false)).toBe(false);
    expect(matchesShortcut(press("k", { metaKey: true }), "mod+k", true)).toBe(true);
  });

  it("does not accept more or fewer modifiers", () => {
    expect(matchesShortcut(press("K", { ctrlKey: true, shiftKey: true }), "mod+k", false)).toBe(false);
    expect(matchesShortcut(press("K", { ctrlKey: true, shiftKey: true }), "mod+shift+k", false)).toBe(true);
    expect(matchesShortcut(press("k"), "mod+k", false)).toBe(false);
  });

  it("knows signs and named keys", () => {
    expect(matchesShortcut(press("?", { shiftKey: true }), "?", false)).toBe(true);
    expect(matchesShortcut(press("/"), "/", false)).toBe(true);
    expect(matchesShortcut(press("+", { ctrlKey: true }), "mod++", false)).toBe(true);
    expect(matchesShortcut(press("Escape"), "esc", false)).toBe(true);
  });

  it("survives events without a key", () => {
    expect(matchesShortcut(press(undefined as unknown as string), "k", false)).toBe(false);
  });
});

it("formats for the computer", () => {
  expect(formatShortcut("mod+shift+k")).toEqual(["Ctrl", "Shift", "K"]);
  expect(formatShortcut("mod+shift+k", true)).toEqual(["⌘", "⇧", "K"]);
  expect(formatShortcut("enter")).toEqual(["↵"]);
});
