import { describe, expect, it } from "vitest";
import {
  TAGS_INPUT_LABELS,
  addTags,
  getTagFocusAfterRemove,
  getTagRejectionText,
  getTagsCountText,
  getTagsInputKeyAction,
  hasTagDelimiter,
  removeTag,
  splitTags,
} from "./tags-input";

describe("adding tags", () => {
  it("splits text at commas and new lines", () => {
    expect(splitTags(" red, green ,,blue\nwhite")).toEqual(["red", "green", "blue", "white"]);
    expect(splitTags("a b;c", [" ", ";"])).toEqual(["a", "b", "c"]);
    expect(hasTagDelimiter("red,")).toBe(true);
    expect(hasTagDelimiter("red")).toBe(false);
  });

  it("refuses doubles and too many, and says why", () => {
    const result = addTags(["red"], "red, green, blue", { max: 2 });
    expect(result.tags).toEqual(["red", "green"]);
    expect(result.added).toEqual(["green"]);
    expect(result.rejected).toEqual([
      { tag: "red", reason: "duplicate" },
      { tag: "blue", reason: "max" },
    ]);
    expect(getTagRejectionText(result.rejected, TAGS_INPUT_LABELS)).toBe(
      "red is already there. blue was not added: the list is full",
    );
    expect(addTags(["red"], "red", { allowDuplicates: true }).tags).toEqual(["red", "red"]);
  });

  it("checks and changes tags on the way in", () => {
    const rules = {
      transform: (tag: string) => tag.toLowerCase(),
      validate: (tag: string) => tag.includes("@") || `${tag} is not an address`,
    };
    const { tags, rejected } = addTags([], "Ann@x.nl, BOB", rules);
    expect(tags).toEqual(["ann@x.nl"]);
    expect(getTagRejectionText(rejected, TAGS_INPUT_LABELS)).toBe("bob is not an address");
    expect(addTags([], "x", { validate: () => false }).rejected).toEqual([{ tag: "x", reason: "invalid" }]);
  });

  it("gives the same list back when nothing was added", () => {
    const tags = ["red"];
    expect(addTags(tags, "red").tags).toBe(tags);
  });
});

describe("keys", () => {
  const field = { index: -1, count: 3, text: "", atStart: true };
  it("goes from the field to the tags and back", () => {
    expect(getTagsInputKeyAction({ key: "Enter" }, field)).toBeNull();
    expect(getTagsInputKeyAction({ key: "Enter" }, { ...field, text: "a" })).toEqual({ type: "add" });
    expect(getTagsInputKeyAction({ key: "Backspace" }, field)).toEqual({ type: "focus", index: 2 });
    expect(getTagsInputKeyAction({ key: "ArrowLeft" }, { ...field, atStart: false })).toBeNull();
    expect(getTagsInputKeyAction({ key: "ArrowRight" }, { ...field, rtl: true })).toEqual({
      type: "focus",
      index: 2,
    });
    expect(getTagsInputKeyAction({ key: "ArrowRight" }, { ...field, index: 2 })).toEqual({
      type: "focus",
      index: -1,
    });
    expect(getTagsInputKeyAction({ key: "ArrowLeft" }, { ...field, index: 0 })).toEqual({
      type: "focus",
      index: 0,
    });
    expect(getTagsInputKeyAction({ key: "Delete" }, { ...field, index: 1 })).toEqual({ type: "remove" });
  });

  it("keeps focus close after a removal", () => {
    expect(removeTag(["a", "b", "c"], 1)).toEqual(["a", "c"]);
    expect(getTagFocusAfterRemove(1, 2)).toBe(1);
    expect(getTagFocusAfterRemove(2, 2)).toBe(-1);
    expect(getTagsCountText(2, 5)).toBe("2 / 5");
    expect(getTagsCountText(2, undefined)).toBeNull();
  });
});
