import type { InputSize } from "../input/input";
import { cx } from "../utils/cx";
import { Keys } from "../utils/keys";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless CodeInput: a box per character, for codes from an SMS or an app.
 *
 * Anatomy:
 *
 *   div.nexa-code-input
 *     label.nexa-input__label
 *     div.nexa-code-input__control           always left to right
 *       input.nexa-code-input__native        one real text field, invisible, on top of the boxes
 *       span.nexa-code-input__slot           one per character, only drawn; data-active, data-filled
 *       span.nexa-code-input__separator      between groups
 *     div.nexa-input__footer                 helper or error text
 *
 * One field in place of one per character: pasting, filling in a code from an
 * SMS, password managers and screen readers then work as in any text field.
 */

export const CODE_INPUT_TYPES = ["numeric", "alphanumeric", "text"] as const;
export const CODE_INPUT_VARIANTS = ["outline", "filled", "underline"] as const;

export type CodeInputType = (typeof CODE_INPUT_TYPES)[number];
export type CodeInputVariant = (typeof CODE_INPUT_VARIANTS)[number];

export interface CodeInputOptions {
  /** How many characters the code has. */
  length?: number;
  /** What can be typed: digits, digits and letters, or anything but spaces. */
  type?: CodeInputType;
  variant?: CodeInputVariant;
  size?: InputSize;
  /** Shows dots, like a password. */
  mask?: boolean;
  /** Turns letters into capitals. */
  uppercase?: boolean;
  /** Boxes per group, with a line between them: 3 gives 123–456. */
  groupSize?: number;
  /** Boxes against each other in place of loose ones. */
  attached?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
}

export type ResolvedCodeInputOptions = Required<CodeInputOptions>;

export const CODE_INPUT_DEFAULTS: ResolvedCodeInputOptions = {
  length: 6,
  type: "numeric",
  variant: "outline",
  size: "md",
  mask: false,
  uppercase: false,
  groupSize: 0,
  attached: false,
  disabled: false,
  readOnly: false,
  required: false,
  invalid: false,
};

export const CODE_INPUT_CLASS = "nexa-code-input";

export function resolveCodeInputOptions(options: CodeInputOptions = {}): ResolvedCodeInputOptions {
  return resolveOptions(CODE_INPUT_DEFAULTS, options);
}

export function getCodeInputClassName(options: CodeInputOptions = {}): string {
  const o = resolveCodeInputOptions(options);
  return cx(
    CODE_INPUT_CLASS,
    `${CODE_INPUT_CLASS}--${o.variant}`,
    `${CODE_INPUT_CLASS}--${o.size}`,
    o.attached && `${CODE_INPUT_CLASS}--attached`,
    o.invalid && `${CODE_INPUT_CLASS}--invalid`,
    o.disabled && `${CODE_INPUT_CLASS}--disabled`,
    o.readOnly && `${CODE_INPUT_CLASS}--readonly`,
  );
}

const NOT_ALLOWED: Record<CodeInputType, RegExp> = {
  numeric: /[^0-9]/g,
  alphanumeric: /[^a-zA-Z0-9]/g,
  text: /\s/g,
};

/** Drops what doesn't belong in the code, so "123-456" can be pasted. */
export function cleanCode(text: string, options: CodeInputOptions = {}): string {
  const o = resolveCodeInputOptions(options);
  const code = text.replace(NOT_ALLOWED[o.type], "").slice(0, o.length);
  return o.uppercase ? code.toUpperCase() : code;
}

/**
 * The code after the user changed the text field. `inserted` is what was typed
 * (InputEvent.data): a letter in a code of digits must not take the place of
 * the digit that was selected.
 */
export function getNextCode(
  previous: string,
  text: string,
  inserted: string | null | undefined,
  options: CodeInputOptions = {},
): string {
  if (inserted && cleanCode(inserted, options) === "") return previous;
  return cleanCode(text, options);
}

/** Where the cursor goes after a change. Backspace goes back one box, also in the middle of a code. */
export function getNextCodePosition(
  text: string,
  cursor: number,
  inputType: string | undefined,
  options: CodeInputOptions = {},
): number {
  const position = cleanCode(text.slice(0, cursor), options).length;
  const deletedInside = inputType === "deleteContentBackward" && position < cleanCode(text, options).length;
  return deletedInside ? Math.max(0, position - 1) : position;
}

export function isCodeComplete(code: string, options: CodeInputOptions = {}): boolean {
  return code.length === resolveCodeInputOptions(options).length;
}

export interface CodeSlot {
  index: number;
  /** The character, or a dot with `mask`. */
  text: string;
  active: boolean;
  /** Draw a blinking cursor: active and still empty. */
  caret: boolean;
  /** Draw a line before this box. */
  separated: boolean;
  first: boolean;
  last: boolean;
}

/** @param position where the cursor is, or null when the field has no focus */
export function getCodeSlots(
  code: string,
  position: number | null,
  options: CodeInputOptions = {},
): CodeSlot[] {
  const { length, mask, groupSize } = resolveCodeInputOptions(options);
  const active = position === null ? -1 : Math.min(position, code.length, length - 1);
  return Array.from({ length }, (_, index) => {
    const char = code[index] ?? "";
    const separated = groupSize > 0 && index > 0 && index % groupSize === 0;
    return {
      index,
      text: char && mask ? "•" : char,
      active: index === active,
      caret: index === active && char === "",
      separated,
      first: index === 0 || separated,
      last: index === length - 1 || (groupSize > 0 && (index + 1) % groupSize === 0),
    };
  });
}

/**
 * The text selection for a cursor position. A filled box is selected as a
 * whole, so typing replaces it; an empty one only has the cursor.
 */
export function getCodeSelection(
  code: string,
  position: number,
  options: CodeInputOptions = {},
): [start: number, end: number] {
  const { length } = resolveCodeInputOptions(options);
  const start = Math.max(0, Math.min(position, code.length, length - 1));
  return [start, Math.min(start + 1, code.length)];
}

/** Where an arrow key goes; null leaves the key to the text field. */
export function getCodeKeyPosition(
  event: {
    readonly key: string;
    readonly shiftKey: boolean;
    readonly ctrlKey: boolean;
    readonly metaKey: boolean;
  },
  position: number,
  code: string,
): number | null {
  if (event.shiftKey || event.ctrlKey || event.metaKey) return null;
  if (event.key === Keys.ArrowLeft) return Math.max(0, position - 1);
  if (event.key === Keys.ArrowRight) return Math.min(code.length, position + 1);
  if (event.key === Keys.Home || event.key === Keys.ArrowUp) return 0;
  if (event.key === Keys.End || event.key === Keys.ArrowDown) return code.length;
  return null;
}

/** The box at a horizontal place on screen: the last one that starts before it. */
export function getCodeSlotAt(
  x: number,
  slots: ArrayLike<{ getBoundingClientRect(): { left: number } }>,
): number {
  let found = 0;
  for (let i = 0; i < slots.length; i++) if (slots[i]!.getBoundingClientRect().left <= x) found = i;
  return found;
}

/** Attributes for the field, on top of getInputNativeAttributes. */
export function getCodeInputAttributes(options: CodeInputOptions = {}) {
  const o = resolveCodeInputOptions(options);
  return {
    type: o.mask ? ("password" as const) : ("text" as const),
    inputMode: o.type === "numeric" ? ("numeric" as const) : ("text" as const),
    // Phones offer the code from an SMS with this.
    autoComplete: "one-time-code",
    autoCapitalize: o.uppercase ? "characters" : "none",
    autoCorrect: "off",
    spellCheck: false,
  };
}
