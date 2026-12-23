import { describe, expect, it } from "vitest";
import {
  cleanCode,
  getCodeInputAttributes,
  getCodeInputClassName,
  getCodeKeyPosition,
  getCodeSelection,
  getCodeSlotAt,
  getCodeSlots,
  getNextCode,
  getNextCodePosition,
  isCodeComplete,
} from "./code-input";

const press = (key: string) => ({ key, shiftKey: false, ctrlKey: false, metaKey: false });

describe("code input", () => {
  it("keeps only what belongs in the code", () => {
    expect(cleanCode("123-456 7")).toBe("123456");
    expect(cleanCode("ab-12", { type: "alphanumeric", uppercase: true })).toBe("AB12");
    expect(cleanCode("a b#", { type: "text", length: 4 })).toBe("ab#");
    expect(isCodeComplete("1234", { length: 4 })).toBe(true);
    expect(isCodeComplete("123", { length: 4 })).toBe(false);
  });

  it("does not let a wrong character take the place of a good one", () => {
    // "3" was selected and "a" typed over it.
    expect(getNextCode("123456", "12a456", "a")).toBe("123456");
    expect(getNextCode("123456", "129456", "9")).toBe("129456");
    expect(getNextCode("", "12-34", null)).toBe("1234");
  });

  it("moves the cursor along", () => {
    expect(getNextCodePosition("1", 1, "insertText")).toBe(1);
    // Backspace at the end stays in the box that is now empty; inside it goes one back.
    expect(getNextCodePosition("12", 2, "deleteContentBackward")).toBe(2);
    expect(getNextCodePosition("12456", 2, "deleteContentBackward")).toBe(1);
    expect(getNextCodePosition("2345", 0, "deleteContentBackward")).toBe(0);
  });

  it("draws a box per character", () => {
    const slots = getCodeSlots("12", 2, { length: 6, groupSize: 3 });
    expect(slots.map((slot) => slot.text)).toEqual(["1", "2", "", "", "", ""]);
    expect(slots.map((slot) => slot.active)).toEqual([false, false, true, false, false, false]);
    expect(slots[2]).toMatchObject({ caret: true, last: true });
    expect(slots[3]).toMatchObject({ separated: true, first: true });
    // Full: the last box stays active, without a cursor.
    expect(getCodeSlots("1234", 4, { length: 4 })[3]).toMatchObject({ active: true, caret: false });
    expect(getCodeSlots("12", null, { mask: true })[0]).toMatchObject({ text: "•", active: false });
  });

  it("selects the character in the active box", () => {
    expect(getCodeSelection("123", 1)).toEqual([1, 2]);
    expect(getCodeSelection("123", 3)).toEqual([3, 3]);
    expect(getCodeSelection("123456", 6)).toEqual([5, 6]);
  });

  it("moves with the arrow keys", () => {
    expect(getCodeKeyPosition(press("ArrowLeft"), 2, "123")).toBe(1);
    expect(getCodeKeyPosition(press("ArrowRight"), 3, "123")).toBe(3);
    expect(getCodeKeyPosition(press("Home"), 3, "123")).toBe(0);
    expect(getCodeKeyPosition({ ...press("ArrowLeft"), shiftKey: true }, 2, "123")).toBeNull();
    expect(getCodeKeyPosition(press("1"), 2, "123")).toBeNull();
  });

  it("finds the box that was pressed", () => {
    const boxes = [0, 40, 80].map((left) => ({ getBoundingClientRect: () => ({ left }) }));
    expect([-5, 10, 45, 500].map((x) => getCodeSlotAt(x, boxes))).toEqual([0, 0, 1, 2]);
  });

  it("asks phones for the code from an SMS", () => {
    expect(getCodeInputAttributes()).toMatchObject({ autoComplete: "one-time-code", inputMode: "numeric" });
    expect(getCodeInputAttributes({ mask: true }).type).toBe("password");
    expect(getCodeInputClassName({ attached: true, invalid: true })).toBe(
      "nexa-code-input nexa-code-input--outline nexa-code-input--md nexa-code-input--attached nexa-code-input--invalid",
    );
  });
});
