import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless multi-line text field.
 *
 * Anatomy (the same parts as Input, minus prefix/suffix):
 *
 *   div.nexa-textarea                   root, carries the modifier classes
 *     label.nexa-textarea__label        optional, linked with for/id
 *     div.nexa-textarea__control        the visible box with the border
 *       textarea.nexa-textarea__native  the real <textarea>
 *     div.nexa-textarea__footer
 *       p.nexa-textarea__helper | p.nexa-textarea__error
 *       span.nexa-textarea__count       when showCount and maxLength are set
 *
 * Auto-resize: the wrapper measures the textarea (scrollHeight, line height,
 * padding, border) and asks `getTextareaAutoHeight()` how tall it should be.
 * The arithmetic lives here; only the measuring needs the DOM.
 */

export const TEXTAREA_VARIANTS = ["outline", "filled", "underline"] as const;
export const TEXTAREA_SIZES = ["sm", "md", "lg"] as const;
export const TEXTAREA_RESIZE = ["none", "vertical", "horizontal", "both"] as const;

export type TextareaVariant = (typeof TEXTAREA_VARIANTS)[number];
export type TextareaSize = (typeof TEXTAREA_SIZES)[number];
/** Which way the user may drag the corner handle. */
export type TextareaResize = (typeof TEXTAREA_RESIZE)[number];

export interface TextareaOptions {
  variant?: TextareaVariant;
  size?: TextareaSize;
  /** The drag handle. Ignored (always "none") while `autoResize` is on. */
  resize?: TextareaResize;
  /** Grows with its content between `minRows` and `maxRows` (MUI's TextareaAutosize). */
  autoResize?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  /** Shows "used / maxLength" under the field (needs maxLength). */
  showCount?: boolean;
  fullWidth?: boolean;
}

export type ResolvedTextareaOptions = Required<TextareaOptions>;

export const TEXTAREA_DEFAULTS: ResolvedTextareaOptions = {
  variant: "outline",
  size: "md",
  resize: "vertical",
  autoResize: false,
  disabled: false,
  readOnly: false,
  required: false,
  invalid: false,
  showCount: false,
  fullWidth: false,
};

export const TEXTAREA_CLASS = "nexa-textarea";

export function resolveTextareaOptions(options: TextareaOptions = {}): ResolvedTextareaOptions {
  return resolveOptions(TEXTAREA_DEFAULTS, options);
}

export function getTextareaClassName(options: TextareaOptions = {}): string {
  const o = resolveTextareaOptions(options);
  const resize = o.autoResize ? "none" : o.resize;
  return cx(
    TEXTAREA_CLASS,
    `${TEXTAREA_CLASS}--${o.variant}`,
    `${TEXTAREA_CLASS}--${o.size}`,
    `${TEXTAREA_CLASS}--resize-${resize}`,
    o.autoResize && `${TEXTAREA_CLASS}--auto-resize`,
    o.invalid && `${TEXTAREA_CLASS}--invalid`,
    o.disabled && `${TEXTAREA_CLASS}--disabled`,
    o.readOnly && `${TEXTAREA_CLASS}--readonly`,
    o.fullWidth && `${TEXTAREA_CLASS}--full-width`,
  );
}

export interface TextareaIds {
  textarea: string;
  label: string;
  helper: string;
  error: string;
  count: string;
}

export function getTextareaIds(baseId: string): TextareaIds {
  return {
    textarea: `${baseId}-textarea`,
    label: `${baseId}-label`,
    helper: `${baseId}-helper`,
    error: `${baseId}-error`,
    count: `${baseId}-count`,
  };
}

export interface TextareaParts {
  helperText?: boolean;
  errorText?: boolean;
  count?: boolean;
}

export function showsTextareaError(options: TextareaOptions, parts: TextareaParts = {}): boolean {
  return resolveTextareaOptions(options).invalid && !!parts.errorText;
}

export interface TextareaNativeAttributes {
  id: string;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  "aria-invalid"?: "true";
  "aria-describedby"?: string;
}

/** Attributes for the native <textarea>. Same rules as Input: the error replaces the helper. */
export function getTextareaNativeAttributes(
  options: TextareaOptions,
  ids: TextareaIds,
  parts: TextareaParts = {},
): TextareaNativeAttributes {
  const o = resolveTextareaOptions(options);
  const describedBy = [
    showsTextareaError(o, parts) ? ids.error : parts.helperText ? ids.helper : undefined,
    parts.count && o.showCount ? ids.count : undefined,
  ].filter(Boolean);
  const attrs: TextareaNativeAttributes = {
    id: ids.textarea,
    disabled: o.disabled,
    readOnly: o.readOnly,
    required: o.required,
  };
  if (o.invalid) attrs["aria-invalid"] = "true";
  if (describedBy.length) attrs["aria-describedby"] = describedBy.join(" ");
  return attrs;
}

/** "3 / 200". Returns null when there is no limit to count against. */
export function getTextareaCountText(value: string | null | undefined, maxLength: number | null | undefined) {
  if (maxLength == null || maxLength < 0) return null;
  return `${value?.length ?? 0} / ${maxLength}`;
}

/** What the wrapper measured on the textarea (all in px). */
export interface TextareaMeasurements {
  /** `scrollHeight` while the height is "auto": content plus vertical padding. */
  scrollHeight: number;
  lineHeight: number;
  /** padding-top + padding-bottom */
  paddingBlock: number;
  /** border-top-width + border-bottom-width */
  borderBlock: number;
}

export interface TextareaAutoHeight {
  /** The border-box height to set, in px. */
  height: number;
  /** "auto" once the content is taller than maxRows, so a scrollbar appears. */
  overflowY: "hidden" | "auto";
}

/**
 * Height for an auto-resizing textarea: the content's height, clamped between
 * `minRows` and `maxRows` lines (maxRows `Infinity` = no limit). Assumes
 * `box-sizing: border-box`, which the component CSS sets.
 */
export function getTextareaAutoHeight(
  m: TextareaMeasurements,
  minRows = 1,
  maxRows = Number.POSITIVE_INFINITY,
): TextareaAutoHeight {
  const content = Math.max(0, m.scrollHeight - m.paddingBlock);
  const min = Math.max(1, minRows) * m.lineHeight;
  const max = Math.max(minRows, maxRows) * m.lineHeight;
  const clamped = Math.min(Math.max(content, min), max);
  return {
    height: Math.ceil(clamped + m.paddingBlock + m.borderBlock),
    overflowY: content > max ? "auto" : "hidden",
  };
}

/** The textarea features `autoResizeTextarea` uses. A real HTMLTextAreaElement fits. */
export interface AutoResizeTarget {
  scrollHeight: number;
  style: { height: string; overflowY: string };
}

/** The computed styles it reads. The result of `getComputedStyle(textarea)` fits. */
export interface AutoResizeStyle {
  lineHeight: string;
  fontSize: string;
  paddingTop: string;
  paddingBottom: string;
  borderTopWidth: string;
  borderBottomWidth: string;
}

const px = (value: string) => Number.parseFloat(value) || 0;

/**
 * Measures and sets the height of an auto-resizing textarea. Call it after
 * every value change (and on mount):
 *
 *   autoResizeTextarea(el, getComputedStyle(el), minRows, maxRows);
 *
 * The height is first reset to "auto", so `scrollHeight` reports the
 * content's natural height, also when text was deleted. A `line-height` of
 * "normal" can't be read as a number; 1.5 × font-size is assumed then.
 */
export function autoResizeTextarea(
  el: AutoResizeTarget,
  style: AutoResizeStyle,
  minRows = 1,
  maxRows = Number.POSITIVE_INFINITY,
): TextareaAutoHeight {
  el.style.height = "auto";
  const lineHeight = px(style.lineHeight) || (px(style.fontSize) || 16) * 1.5;
  const result = getTextareaAutoHeight(
    {
      scrollHeight: el.scrollHeight,
      lineHeight,
      paddingBlock: px(style.paddingTop) + px(style.paddingBottom),
      borderBlock: px(style.borderTopWidth) + px(style.borderBottomWidth),
    },
    minRows,
    maxRows,
  );
  el.style.height = `${result.height}px`;
  el.style.overflowY = result.overflowY;
  return result;
}
