import { getInputClassName } from "../input/input";
import type { InputSize, InputVariant } from "../input/input";
import { cx } from "../utils/cx";
import type { EventSource } from "../utils/events";
import { Keys } from "../utils/keys";
import { delay } from "../utils/timer";

/**
 * Headless NumberInput: a text field for a number, with buttons to step.
 * Follows https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/
 *
 * Anatomy. The field looks like an Input, so it uses the Input's classes:
 *
 *   div.nexa-input.nexa-number-input
 *     label.nexa-input__label
 *     div.nexa-input__control
 *       button.nexa-number-input__step        −, with buttons="sides"
 *       span.nexa-input__prefix
 *       input.nexa-input__native              role="spinbutton", type="text"
 *       span.nexa-input__suffix
 *       span.nexa-number-input__steps         ▲ and ▼, with buttons="stacked"
 *       button.nexa-number-input__step        +, with buttons="sides"
 *     div.nexa-input__footer                  helper or error text
 *
 * Why not <input type="number">: that one can't show "1,250.00" or "€", drops
 * text it doesn't understand without telling you, and changes when you scroll.
 *
 * While typing the text is free. It becomes the value on Enter or when leaving.
 */

export const NUMBER_INPUT_BUTTONS = ["stacked", "sides", "none"] as const;
export type NumberInputButtons = (typeof NUMBER_INPUT_BUTTONS)[number];

export interface NumberInputOptions {
  variant?: InputVariant;
  size?: InputSize;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  fullWidth?: boolean;
  /** Where the step buttons are: on top of each other, on both sides, or nowhere. */
  buttons?: NumberInputButtons;
}

export interface NumberInputRules {
  min?: number;
  max?: number;
  /** How much an arrow key or button adds. */
  step?: number;
  /** How much PageUp, PageDown and Shift with an arrow add. Default: ten steps. */
  largeStep?: number;
  /** Round to this many decimals. Default: as many as are typed. */
  precision?: number;
  /** Language for the decimal sign and the thousands, such as "nl-NL". */
  locale?: string;
  /** How the number looks: `{ style: "currency", currency: "EUR" }`. */
  format?: Intl.NumberFormatOptions;
}

export interface NumberInputLabels {
  increase: string;
  decrease: string;
}

export const NUMBER_INPUT_LABELS: NumberInputLabels = { increase: "Increase", decrease: "Decrease" };
export const NUMBER_INPUT_CLASS = "nexa-number-input";
export const NUMBER_INPUT_LOCALE = "en-US";

/** Path data (24×24 grid, 2px stroke). */
export const NUMBER_INPUT_UP_ICON_PATH = "m6 15 6-6 6 6";
export const NUMBER_INPUT_DOWN_ICON_PATH = "m6 9 6 6 6-6";
export const NUMBER_INPUT_PLUS_ICON_PATH = "M12 5v14M5 12h14";
export const NUMBER_INPUT_MINUS_ICON_PATH = "M5 12h14";

export function getNumberInputClassName(options: NumberInputOptions = {}): string {
  const { buttons = "stacked" } = options;
  return cx(getInputClassName(options), NUMBER_INPUT_CLASS, `${NUMBER_INPUT_CLASS}--${buttons}`);
}

function countDecimals(value: number): number {
  const [digits = "", exponent] = String(value).split("e");
  const decimals = digits.split(".")[1]?.length ?? 0;
  return Math.max(0, decimals - Number(exponent ?? 0));
}

function round(value: number, decimals: number): number {
  return Number(value.toFixed(Math.min(decimals, 20)));
}

/** Keeps a number inside the limits, with the wanted number of decimals. */
export function clampNumber(value: number, rules: NumberInputRules = {}): number {
  const { min = -Infinity, max = Infinity, precision } = rules;
  const rounded = precision === undefined ? value : round(value, precision);
  return Math.min(max, Math.max(min, rounded));
}

/**
 * One step up or down. Lands on whole steps, counted from `min`: 7 with step 5
 * goes to 10. Also hides that 0.1 + 0.2 is 0.30000000000000004 to a computer.
 */
export function stepNumber(
  value: number | null,
  direction: 1 | -1,
  rules: NumberInputRules = {},
  large = false,
): number {
  const { min, max, step = 1 } = rules;
  if (value === null) {
    // Empty: start at 0, or at the limit that is closest to it.
    return clampNumber(0, rules);
  }
  const amount = large ? (rules.largeStep ?? step * 10) : step;
  const base = min ?? 0;
  const decimals = Math.max(countDecimals(amount), countDecimals(base), countDecimals(value));
  const steps = round((value - base) / amount, 10);
  const onStep = Number.isInteger(steps);
  const next = onStep
    ? value + direction * amount
    : base + (direction === 1 ? Math.ceil(steps) : Math.floor(steps)) * amount;
  const rounded = round(next, decimals);
  // Never past a limit, and never the wrong way when the value is outside them.
  if (direction === 1) return max === undefined ? rounded : Math.max(value, Math.min(max, rounded));
  return min === undefined ? rounded : Math.min(value, Math.max(min, rounded));
}

export function canStepNumber(
  value: number | null,
  direction: 1 | -1,
  rules: NumberInputRules = {},
): boolean {
  if (value === null) return true;
  return direction === 1 ? value < (rules.max ?? Infinity) : value > (rules.min ?? -Infinity);
}

export function formatNumber(value: number | null, rules: NumberInputRules = {}): string {
  if (value === null || Number.isNaN(value)) return "";
  const { locale = NUMBER_INPUT_LOCALE, precision, format } = rules;
  const digits: Intl.NumberFormatOptions =
    precision !== undefined
      ? { minimumFractionDigits: precision, maximumFractionDigits: precision }
      : format
        ? {}
        : { maximumFractionDigits: 20 };
  return new Intl.NumberFormat(locale, { ...digits, ...format }).format(value);
}

/** The signs a language writes numbers with. */
function getNumberSigns(locale: string) {
  const parts = new Intl.NumberFormat(locale, { useGrouping: true }).formatToParts(-12345.6);
  const find = (type: string) => parts.find((part) => part.type === type)?.value;
  const digits = new Intl.NumberFormat(locale, { useGrouping: false }).format(9876543210);
  return { decimal: find("decimal") ?? ".", group: find("group") ?? ",", digits: [...digits].reverse() };
}

/**
 * Reads what somebody typed: "1,250.50", "€ 1.250,50" (in Dutch), "12 kg".
 * Returns null when there is no number in it, and for an empty text.
 */
export function parseNumber(text: string, rules: NumberInputRules = {}): number | null {
  const { locale = NUMBER_INPUT_LOCALE, format } = rules;
  const { decimal, group, digits } = getNumberSigns(locale);
  // Groups are often split by a special space or quote that isn't on a keyboard.
  const isGroup = (char: string) =>
    char === group || (/\s/.test(group) && /\s/.test(char)) || (group === "’" && char === "'");
  let plain = "";
  for (const char of text) {
    const digit = digits.indexOf(char);
    if (digit !== -1) plain += digit;
    else if (char === decimal) plain += ".";
    else if (!isGroup(char)) plain += char === "−" ? "-" : char;
  }
  // "(5)" is how accountants write −5.
  const negative = /^[^\d.]*-/.test(plain) || /^\s*\(.*\)\s*$/.test(plain);
  const found = /\d*\.?\d+(e[+-]?\d+)?|\d+/i.exec(plain.replace(/(\d)\.(?!\d)/, "$1"));
  if (!found) return null;
  const amount = Number(found[0]);
  if (!Number.isFinite(amount)) return null;
  const value = negative ? -amount : amount;
  // "45%" is 0.45.
  return format?.style === "percent" ? round(value / 100, countDecimals(value) + 2) : value;
}

/**
 * The value of a typed text. `ignore`: there is text, but no number, so the
 * field should show the old value again.
 */
export function commitNumberText(
  text: string,
  rules: NumberInputRules = {},
): { ignore: true } | { ignore: false; value: number | null } {
  if (text.trim() === "") return { ignore: false, value: null };
  const value = parseNumber(text, rules);
  return value === null ? { ignore: true } : { ignore: false, value: clampNumber(value, rules) };
}

export type NumberInputKeyAction =
  | { type: "step"; direction: 1 | -1; large: boolean }
  | { type: "limit"; limit: "min" | "max" }
  | { type: "commit" };

/** What a key does; null leaves it to the text field. Home and End need a limit to go to. */
export function getNumberInputKeyAction(
  event: {
    readonly key: string;
    readonly shiftKey: boolean;
    readonly ctrlKey: boolean;
    readonly metaKey: boolean;
  },
  rules: NumberInputRules = {},
): NumberInputKeyAction | null {
  const { key, shiftKey } = event;
  if (key === Keys.ArrowUp) return { type: "step", direction: 1, large: shiftKey };
  if (key === Keys.ArrowDown) return { type: "step", direction: -1, large: shiftKey };
  if (key === "PageUp") return { type: "step", direction: 1, large: true };
  if (key === "PageDown") return { type: "step", direction: -1, large: true };
  if (key === Keys.Enter) return { type: "commit" };
  // Shift+Home selects text, so leave that alone.
  if (shiftKey || event.ctrlKey || event.metaKey) return null;
  if (key === Keys.Home && rules.min !== undefined) return { type: "limit", limit: "min" };
  if (key === Keys.End && rules.max !== undefined) return { type: "limit", limit: "max" };
  return null;
}

/** ARIA for the text field, on top of getInputNativeAttributes. */
export function getNumberInputAttributes(value: number | null, rules: NumberInputRules = {}) {
  return {
    role: "spinbutton" as const,
    // The on-screen keyboard of an iPhone has no minus sign with "decimal".
    inputMode: rules.min !== undefined && rules.min >= 0 ? ("decimal" as const) : ("text" as const),
    "aria-valuenow": value ?? undefined,
    "aria-valuemin": rules.min,
    "aria-valuemax": rules.max,
    "aria-valuetext": value === null ? undefined : formatNumber(value, rules),
  };
}

interface WheelLike {
  readonly deltaY: number;
  readonly ctrlKey: boolean;
  preventDefault(): void;
}

/** Lets the mouse wheel step. The page then doesn't scroll, so only do this while the field has focus. */
export function attachNumberWheel(
  input: EventSource,
  config: { isEnabled: () => boolean; step: (direction: 1 | -1) => void },
): () => void {
  const onWheel = (event: WheelLike) => {
    // Ctrl and the wheel zoom the page.
    if (!config.isEnabled() || event.ctrlKey || event.deltaY === 0) return;
    event.preventDefault();
    config.step(event.deltaY < 0 ? 1 : -1);
  };
  input.addEventListener("wheel", onWheel);
  return () => input.removeEventListener("wheel", onWheel);
}

interface PressEvent {
  readonly button: number;
  readonly pointerType: string;
  preventDefault(): void;
}

/**
 * Keeps stepping while a button is held down: first a pause, then quickly.
 * `step` returns false when it can't go further.
 */
export function attachStepButton(
  button: EventSource,
  step: () => boolean,
  timing: { wait?: number; every?: number } = {},
): () => void {
  const { wait = 400, every = 60 } = timing;
  let cancel: (() => void) | undefined;
  let held = false;
  const stop = () => {
    cancel?.();
    cancel = undefined;
  };
  const repeat = () => {
    held = true;
    cancel = step() ? delay(repeat, every) : undefined;
  };
  const onDown = (event: PressEvent) => {
    held = false;
    if (event.button !== 0) return;
    stop();
    cancel = delay(repeat, wait);
  };
  // A click also comes from the keyboard and from screen readers. Not after holding: that has stepped already.
  const onClick = () => {
    stop();
    if (!held) step();
    held = false;
  };
  // Focus stays in the text field, and holding a finger down opens no menu.
  const prevent = (event: PressEvent) => event.preventDefault();

  button.addEventListener("pointerdown", onDown);
  button.addEventListener("click", onClick);
  button.addEventListener("mousedown", prevent);
  button.addEventListener("contextmenu", prevent);
  for (const type of ["pointerup", "pointerleave", "pointercancel"]) button.addEventListener(type, stop);
  return () => {
    stop();
    button.removeEventListener("pointerdown", onDown);
    button.removeEventListener("click", onClick);
    button.removeEventListener("mousedown", prevent);
    button.removeEventListener("contextmenu", prevent);
    for (const type of ["pointerup", "pointerleave", "pointercancel"]) button.removeEventListener(type, stop);
  };
}
