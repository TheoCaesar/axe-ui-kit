import { describe, expect, it } from "vitest";
import {
  getCommandItems,
  getCommandKeyAction,
  getCommandPage,
  scoreCommand,
  type CommandItemInput,
} from "./command-palette";

const items: CommandItemInput[] = [
  { value: "open", label: "Open file", group: "File" },
  { value: "profile", label: "Edit profile", group: "Account" },
  { value: "new", label: "New file", group: "File", keywords: ["create"] },
  { value: "cafe", label: "Café settings", group: "Account" },
  { value: "theme", label: "Theme", items: [{ value: "dark", label: "Dark" }] },
];
const values = (list: readonly CommandItemInput[]) => list.map((item) => item.value);

describe("scoreCommand", () => {
  it("prefers whole words over parts of words", () => {
    const file = scoreCommand(items[0]!, "file");
    const profile = scoreCommand(items[1]!, "file");
    expect(file).toBeGreaterThan(profile);
    expect(profile).toBeGreaterThan(0);
  });

  it("wants every word, in any order", () => {
    expect(scoreCommand(items[2]!, "file new")).toBeGreaterThan(0);
    expect(scoreCommand(items[2]!, "file old")).toBe(0);
  });

  it("looks at keywords and forgives accents and missing letters", () => {
    expect(scoreCommand(items[2]!, "create")).toBeGreaterThan(0);
    expect(scoreCommand(items[3]!, "cafe")).toBeGreaterThan(0);
    expect(scoreCommand(items[1]!, "edpf")).toBeGreaterThan(0);
    expect(scoreCommand(items[1]!, "zz")).toBe(0);
  });
});

describe("getCommandItems", () => {
  it("keeps groups together without a search", () => {
    expect(values(getCommandItems(items, ""))).toEqual(["open", "new", "profile", "cafe", "theme"]);
  });

  it("puts the best group first", () => {
    expect(values(getCommandItems(items, "file"))).toEqual(["open", "new", "profile"]);
    expect(values(getCommandItems(items, "profile"))[0]).toBe("profile");
  });

  it("can leave the filtering to a server, and limit the list", () => {
    expect(getCommandItems(items, "nothing", false)).toHaveLength(5);
    expect(values(getCommandItems(items, "file", undefined, 1))).toEqual(["open"]);
  });
});

describe("getCommandPage", () => {
  it("opens sub pages and stops at one that is gone", () => {
    expect(values(getCommandPage(items, ["theme"]).items)).toEqual(["dark"]);
    expect(getCommandPage(items, ["theme"]).parent?.label).toBe("Theme");
    expect(getCommandPage(items, ["gone"]).items).toBe(items);
  });
});

describe("getCommandKeyAction", () => {
  const empty = { query: "", nested: false };
  it("moves, chooses and goes back", () => {
    expect(getCommandKeyAction({ key: "ArrowDown" }, empty)).toEqual({ type: "move", move: "next" });
    expect(getCommandKeyAction({ key: "Enter" }, empty)).toEqual({ type: "choose" });
    expect(getCommandKeyAction({ key: "Backspace" }, empty)).toBeNull();
    expect(getCommandKeyAction({ key: "Backspace" }, { query: "", nested: true })).toEqual({ type: "back" });
    expect(getCommandKeyAction({ key: "Backspace" }, { query: "a", nested: true })).toBeNull();
  });

  it("leaves Home in a text and Enter while composing to the field", () => {
    expect(getCommandKeyAction({ key: "Home" }, { query: "a", nested: false })).toBeNull();
    expect(getCommandKeyAction({ key: "Enter", isComposing: true }, empty)).toBeNull();
  });
});
