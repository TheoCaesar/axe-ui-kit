import { cx } from "../utils/cx";
import type { EventSource } from "../utils/events";
import { Keys } from "../utils/keys";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Slider: pick a number, or a range with two or more thumbs. Follows
 * https://www.w3.org/WAI/ARIA/apg/patterns/slider/ and .../slider-multithumb/
 *
 * Anatomy:
 *
 *   div.nexa-slider                       root, carries the modifier classes
 *     div.nexa-slider__header             optional: label and value text
 *     div.nexa-slider__row                optional content before and after the control
 *       div.nexa-slider__control          the area that reacts to the pointer
 *         div.nexa-slider__rail           positions are percentages of this box
 *           div.nexa-slider__track        the full line
 *           div.nexa-slider__range        the filled part
 *           span.nexa-slider__mark        a dot, with .nexa-slider__mark-label
 *           div.nexa-slider__thumb        role="slider", one per value
 *             span.nexa-slider__bubble    the value above the thumb
 *     div.nexa-slider__footer             helper or error text
 *
 * Positions are written as --nexa-slider-* variables; the CSS decides whether
 * they mean left, right (RTL) or bottom (vertical).
 */

export const SLIDER_SIZES = ["sm", "md", "lg"] as const;
export const SLIDER_COLORS = ["primary", "accent", "neutral", "success", "warning", "danger"] as const;
export const SLIDER_TRACKS = ["normal", "inverted", "none"] as const;
export const SLIDER_BUBBLES = ["auto", "always", "off"] as const;

export type SliderSize = (typeof SLIDER_SIZES)[number];
export type SliderColor = (typeof SLIDER_COLORS)[number];
/** Which part is filled: up to the thumb (or between thumbs), everything else, or nothing. */
export type SliderTrack = (typeof SLIDER_TRACKS)[number];
/** The value above the thumb: while used, always, or never. */
export type SliderBubble = (typeof SLIDER_BUBBLES)[number];

/** One number, or a list with one number per thumb, from low to high. */
export type SliderValue = number | readonly number[];

export interface SliderMark {
  value: number;
  label?: string;
}

export interface SliderOptions {
  min?: number;
  max?: number;
  /** Distance between values. `null`: only the values of `marks` can be chosen. */
  step?: number | null;
  /** Step for PageUp/PageDown and Shift + arrow. Default: a tenth of the slider. */
  largeStep?: number;
  /** Smallest distance between two thumbs. */
  minDistance?: number;
  /** `true` puts a dot at every step; a list puts them where you want, with labels. */
  marks?: boolean | readonly SliderMark[];
  size?: SliderSize;
  color?: SliderColor;
  vertical?: boolean;
  /** Low values at the end instead of the start. */
  reversed?: boolean;
  track?: SliderTrack;
  /** With one thumb: fill from this value instead of `min`, e.g. 0 between -50 and 50. */
  origin?: number;
  bubble?: SliderBubble;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
}

export type ResolvedSliderOptions = Omit<Required<SliderOptions>, "origin" | "largeStep"> &
  Pick<SliderOptions, "origin" | "largeStep">;

export const SLIDER_DEFAULTS: ResolvedSliderOptions = {
  min: 0,
  max: 100,
  step: 1,
  largeStep: undefined,
  minDistance: 0,
  marks: false,
  size: "md",
  color: "primary",
  vertical: false,
  reversed: false,
  track: "normal",
  origin: undefined,
  bubble: "auto",
  disabled: false,
  readOnly: false,
  invalid: false,
};

export const SLIDER_CLASS = "nexa-slider";

export function resolveSliderOptions(options: SliderOptions = {}): ResolvedSliderOptions {
  return resolveOptions<SliderOptions>(SLIDER_DEFAULTS as Required<SliderOptions>, options);
}

export function getSliderClassName(options: SliderOptions = {}): string {
  const o = resolveSliderOptions(options);
  const hasLabels = Array.isArray(o.marks) && o.marks.some((mark: SliderMark) => mark.label);
  return cx(
    SLIDER_CLASS,
    `${SLIDER_CLASS}--${o.size}`,
    `${SLIDER_CLASS}--${o.color}`,
    o.vertical && `${SLIDER_CLASS}--vertical`,
    hasLabels && `${SLIDER_CLASS}--labelled`,
    `${SLIDER_CLASS}--bubble-${o.bubble}`,
    o.disabled && `${SLIDER_CLASS}--disabled`,
    o.readOnly && `${SLIDER_CLASS}--readonly`,
    o.invalid && `${SLIDER_CLASS}--invalid`,
  );
}

export function isSliderLocked(options: SliderOptions = {}): boolean {
  const o = resolveSliderOptions(options);
  return o.disabled || o.readOnly;
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** Inside, the value is always a sorted list within min and max. */
export function toSliderValues(value: SliderValue | null | undefined, options: SliderOptions = {}): number[] {
  const { min, max } = resolveSliderOptions(options);
  const list = value == null ? [min] : typeof value === "number" ? [value] : [...value];
  return list.map((v) => clamp(Number.isFinite(v) ? v : min, min, max)).sort((a, b) => a - b);
}

function countDecimals(value: number): number {
  const [digits = "", exponent = "0"] = String(value).split("e");
  return Math.max(0, (digits.split(".")[1]?.length ?? 0) - Number(exponent));
}

export interface ResolvedSliderMark extends SliderMark {
  /** Distance from the start of the rail, in percent. */
  position: number;
  /** Inside the filled part. */
  active: boolean;
}

/** More dots than this would touch each other, so `marks: true` draws none. */
const MAX_AUTO_MARKS = 100;

function getMarkValues(o: ResolvedSliderOptions): SliderMark[] {
  if (Array.isArray(o.marks)) {
    const marks = o.marks as readonly SliderMark[];
    return marks.filter((m) => m.value >= o.min && m.value <= o.max).sort((a, b) => a.value - b.value);
  }
  if (!o.marks || !o.step || o.step <= 0) return [];
  const count = Math.floor((o.max - o.min) / o.step + 1e-9);
  if (count > MAX_AUTO_MARKS) return [];
  return Array.from({ length: count + 1 }, (_, i) => ({ value: snapSliderValue(o.min + i * o.step!, o) }));
}

/** The nearest value that can be chosen. */
export function snapSliderValue(value: number, options: SliderOptions = {}): number {
  const o = resolveSliderOptions(options);
  if (o.step === null) {
    const marks = getMarkValues(o);
    if (marks.length > 0) {
      const distance = (mark: SliderMark) => Math.abs(mark.value - value);
      return marks.reduce((best, mark) => (distance(mark) < distance(best) ? mark : best)).value;
    }
  }
  const step = o.step && o.step > 0 ? o.step : 1;
  const snapped = o.min + Math.round((value - o.min) / step) * step;
  // 0.1 + 0.2 = 0.30000000000000004; cut off what the step can't produce.
  const decimals = Math.min(20, Math.max(countDecimals(step), countDecimals(o.min)));
  return clamp(Number(snapped.toFixed(decimals)), o.min, o.max);
}

/** Distance from the start of the rail in percent (from the end when reversed). */
export function getSliderPosition(value: number, options: SliderOptions = {}): number {
  const o = resolveSliderOptions(options);
  if (o.max <= o.min) return 0;
  const percent = ((clamp(value, o.min, o.max) - o.min) / (o.max - o.min)) * 100;
  return o.reversed ? 100 - percent : percent;
}

/** The values between which the slider is filled; null when nothing is. */
function getFilledValues(values: readonly number[], o: ResolvedSliderOptions): [number, number] | null {
  if (o.track === "none" || values.length === 0) return null;
  const first = values[0]!;
  const last = values[values.length - 1]!;
  if (values.length > 1) return [first, last];
  const origin = clamp(o.origin ?? o.min, o.min, o.max);
  return [Math.min(origin, last), Math.max(origin, last)];
}

/** Position and data attributes of .nexa-slider__range. */
export function getSliderRangeAttributes(values: readonly number[], options: SliderOptions = {}) {
  const o = resolveSliderOptions(options);
  const filled = getFilledValues(values, o) ?? [o.min, o.min];
  const [a, b] = filled.map((value) => getSliderPosition(value, o)) as [number, number];
  const start = Math.min(a, b);
  const length = Math.abs(b - a);
  return {
    style: { "--nexa-slider-start": `${start}%`, "--nexa-slider-length": `${length}%` },
    // The rail is a little shorter than the track, so a filled part that touches an end must go on.
    "data-edge-start": length > 0 && start === 0 ? "" : undefined,
    "data-edge-end": length > 0 && start + length === 100 ? "" : undefined,
  };
}

/** Style variable for a thumb or a mark. */
export function getSliderPositionStyle(position: number) {
  return { "--nexa-slider-position": `${position}%` };
}

export function getSliderMarks(values: readonly number[], options: SliderOptions = {}): ResolvedSliderMark[] {
  const o = resolveSliderOptions(options);
  const filled = getFilledValues(values, o);
  return getMarkValues(o).map((mark) => {
    const inside = filled !== null && mark.value >= filled[0] && mark.value <= filled[1];
    return {
      ...mark,
      position: getSliderPosition(mark.value, o),
      active: filled !== null && (o.track === "inverted" ? !inside : inside),
    };
  });
}

/** How far a thumb can go without passing its neighbours. */
export function getSliderThumbLimits(
  values: readonly number[],
  index: number,
  options: SliderOptions = {},
): { min: number; max: number } {
  const o = resolveSliderOptions(options);
  const before = values[index - 1];
  const after = values[index + 1];
  return {
    min: before === undefined ? o.min : Math.min(o.max, before + o.minDistance),
    max: after === undefined ? o.max : Math.max(o.min, after - o.minDistance),
  };
}

/** Moves one thumb. Returns the same list when nothing changes. */
export function moveSliderThumb(
  values: readonly number[],
  index: number,
  value: number,
  options: SliderOptions = {},
): readonly number[] {
  const limits = getSliderThumbLimits(values, index, options);
  if (limits.min > limits.max) return values;
  const next = clamp(snapSliderValue(value, options), limits.min, limits.max);
  return next === values[index] ? values : values.map((v, i) => (i === index ? next : v));
}

/** The thumb that should move to `value`. With thumbs on top of each other: the one that can. */
export function getClosestSliderThumb(values: readonly number[], value: number): number {
  let best = 0;
  values.forEach((v, i) => {
    const difference = Math.abs(v - value) - Math.abs(values[best]! - value);
    if (difference < 0 || (difference === 0 && value > v)) best = i;
  });
  return best;
}

export interface SliderKeyEvent {
  readonly key: string;
  readonly shiftKey: boolean;
  readonly altKey: boolean;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
}

/** The value a key asks for, or null when the key does nothing here. */
export function getSliderKeyValue(
  event: SliderKeyEvent,
  value: number,
  options: SliderOptions = {},
  rtl = false,
): number | null {
  const o = resolveSliderOptions(options);
  if (event.altKey || event.ctrlKey || event.metaKey) return null;
  const { key } = event;
  if (key === Keys.Home) return o.min;
  if (key === Keys.End) return o.max;

  let direction = 0;
  let large = event.shiftKey;
  // Right and up mean "more", unless that is not how the slider is drawn.
  const flipX = (rtl && !o.vertical) !== (o.reversed && !o.vertical);
  const flipY = o.reversed && o.vertical;
  if (key === Keys.ArrowRight) direction = flipX ? -1 : 1;
  else if (key === Keys.ArrowLeft) direction = flipX ? 1 : -1;
  else if (key === Keys.ArrowUp) direction = flipY ? -1 : 1;
  else if (key === Keys.ArrowDown) direction = flipY ? 1 : -1;
  else if (key === "PageUp" || key === "PageDown") {
    direction = key === "PageUp" ? 1 : -1;
    large = true;
  }
  if (direction === 0) return null;

  if (o.step === null) {
    const marks = getMarkValues(o).map((mark) => mark.value);
    if (marks.length > 0) {
      const ahead = direction > 0 ? marks.filter((m) => m > value) : marks.filter((m) => m < value).reverse();
      return ahead[0] ?? value;
    }
  }
  const step = o.step && o.step > 0 ? o.step : 1;
  const largeStep = o.largeStep ?? Math.max(step, snapSliderValue(o.min + (o.max - o.min) / 10, o) - o.min);
  return snapSliderValue(value + direction * (large ? largeStep : step), o);
}

export interface SliderIds {
  label: string;
  helper: string;
  error: string;
}

export function getSliderIds(baseId: string): SliderIds {
  return { label: `${baseId}-label`, helper: `${baseId}-helper`, error: `${baseId}-error` };
}

export function getSliderThumbId(baseId: string, index: number): string {
  return `${baseId}-thumb-${index}`;
}

/** "Minimum" and "Maximum" for two thumbs, numbers for more. One thumb needs no name of its own. */
export function getSliderThumbLabel(
  index: number,
  count: number,
  labels?: readonly string[],
): string | undefined {
  if (labels?.[index] !== undefined) return labels[index];
  if (count === 1) return undefined;
  return count === 2 ? (index === 0 ? "Minimum" : "Maximum") : `Value ${index + 1}`;
}

export interface SliderParts {
  label?: boolean;
  helperText?: boolean;
  errorText?: boolean;
}

export function showsSliderError(options: SliderOptions, parts: SliderParts): boolean {
  return resolveSliderOptions(options).invalid && !!parts.errorText;
}

export function getSliderThumbAttributes(
  options: SliderOptions,
  baseId: string,
  values: readonly number[],
  index: number,
  parts: SliderParts & {
    /** Name of this thumb (getSliderThumbLabel). */
    thumbLabel?: string;
    /** Id of a label elsewhere on the page. */
    labelledBy?: string;
    /** The value as people read it: "€20" instead of 20. */
    valueText?: string;
  } = {},
) {
  const o = resolveSliderOptions(options);
  const ids = getSliderIds(baseId);
  const limits = getSliderThumbLimits(values, index, o);
  const id = getSliderThumbId(baseId, index);
  const labelId = parts.label ? ids.label : parts.labelledBy;
  const value = values[index]!;
  return {
    id,
    role: "slider" as const,
    tabIndex: o.disabled ? undefined : (0 as const),
    "aria-valuemin": limits.min,
    "aria-valuemax": limits.max,
    "aria-valuenow": value,
    "aria-valuetext":
      parts.valueText !== undefined && parts.valueText !== String(value) ? parts.valueText : undefined,
    "aria-orientation": o.vertical ? ("vertical" as const) : ("horizontal" as const),
    "aria-label": parts.thumbLabel,
    // "Price Minimum": the label, then this thumb's own aria-label.
    "aria-labelledby": labelId ? cx(labelId, parts.thumbLabel !== undefined && id) : undefined,
    "aria-describedby": showsSliderError(o, parts) ? ids.error : parts.helperText ? ids.helper : undefined,
    "aria-disabled": o.disabled ? ("true" as const) : undefined,
    "aria-readonly": o.readOnly ? ("true" as const) : undefined,
    "aria-invalid": o.invalid ? ("true" as const) : undefined,
  };
}

export interface SliderRect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

/** The (not yet snapped) value at a point on the screen. */
export function getSliderPointerValue(
  point: { readonly clientX: number; readonly clientY: number },
  rail: SliderRect,
  options: SliderOptions = {},
  rtl = false,
): number {
  const o = resolveSliderOptions(options);
  const length = o.vertical ? rail.height : rail.width;
  if (length <= 0) return o.min;
  const along = o.vertical ? rail.top + rail.height - point.clientY : point.clientX - rail.left;
  let ratio = clamp(along / length, 0, 1);
  if ((rtl && !o.vertical) !== o.reversed) ratio = 1 - ratio;
  return o.min + ratio * (o.max - o.min);
}

interface SliderPointerEvent {
  readonly pointerId: number;
  readonly isPrimary: boolean;
  readonly button: number;
  readonly clientX: number;
  readonly clientY: number;
  readonly target: unknown;
}

/** The parts of an HTMLElement that are used here. */
export interface SliderControlElement extends EventSource {
  setPointerCapture?(pointerId: number): void;
}

export interface SliderDragConfig {
  /** Read at the start of every press and on every move. */
  getState: () => { values: readonly number[]; options: SliderOptions; rtl: boolean; rail: SliderRect };
  /** The thumb that was pressed, or -1 for the track. */
  getThumbIndex: (target: unknown) => number;
  /** Thumb `index` is being dragged, or null when the drag ends. */
  onActive: (index: number | null) => void;
  onChange: (values: readonly number[]) => void;
  /** The user let go after changing something. */
  onCommit: (values: readonly number[]) => void;
}

/**
 * Pressing and dragging, for mouse, pen and touch. A press on the track moves
 * the nearest thumb there. Returns the function that removes it again.
 */
export function attachSliderDrag(control: SliderControlElement, config: SliderDragConfig): () => void {
  let drag: {
    id: number;
    index: number;
    /** Values at the start. The other thumbs stay where they were. */
    start: readonly number[];
    current: readonly number[];
    /** Distance between the pointer and the middle of the thumb, so it doesn't jump. */
    grab: number;
  } | null = null;

  const move = (event: SliderPointerEvent) => {
    if (!drag) return;
    const { options, rtl, rail } = config.getState();
    const wanted = getSliderPointerValue(event, rail, options, rtl) - drag.grab;
    // Thumbs on top of each other: the direction of the first move decides which one it is.
    const stacked = drag.start.filter((v) => v === drag!.start[drag!.index]).length > 1;
    if (stacked && drag.current === drag.start) {
      const index = getClosestSliderThumb(drag.start, wanted);
      if (index !== drag.index) config.onActive((drag.index = index));
    }
    const moved = moveSliderThumb(drag.start, drag.index, wanted, options);
    if (moved[drag.index] === drag.current[drag.index]) return;
    drag.current = moved;
    config.onChange(moved);
  };
  const onDown = (event: SliderPointerEvent) => {
    const { values, options, rtl, rail } = config.getState();
    if (drag || !event.isPrimary || event.button !== 0 || resolveSliderOptions(options).disabled) return;
    const pointed = getSliderPointerValue(event, rail, options, rtl);
    const pressed = config.getThumbIndex(event.target);
    const index = pressed === -1 ? getClosestSliderThumb(values, pointed) : pressed;
    config.onActive(index);
    // Read-only can be focused, not changed.
    if (isSliderLocked(options)) {
      config.onActive(null);
      return;
    }
    const grab = pressed === -1 ? 0 : pointed - values[index]!;
    drag = { id: event.pointerId, index, start: values, current: values, grab };
    control.setPointerCapture?.(event.pointerId);
    if (pressed === -1) move(event);
  };
  const onMove = (event: SliderPointerEvent) => {
    if (drag?.id === event.pointerId) move(event);
  };
  const end = (event: SliderPointerEvent, cancelled: boolean) => {
    if (drag?.id !== event.pointerId) return;
    const { start, current } = drag;
    drag = null;
    config.onActive(null);
    if (current === start) return;
    // Cancelled: the browser started scrolling the page instead. Undo.
    if (cancelled) config.onChange(start);
    else config.onCommit(current);
  };
  const onUp = (event: SliderPointerEvent) => end(event, false);
  const onCancel = (event: SliderPointerEvent) => end(event, true);
  // A mouse press would move focus to the page; the wrapper focuses the thumb itself.
  const onMouseDown = (event: { preventDefault(): void }) => event.preventDefault();

  control.addEventListener("pointerdown", onDown);
  control.addEventListener("pointermove", onMove);
  control.addEventListener("pointerup", onUp);
  control.addEventListener("pointercancel", onCancel);
  control.addEventListener("mousedown", onMouseDown);
  return () => {
    control.removeEventListener("pointerdown", onDown);
    control.removeEventListener("pointermove", onMove);
    control.removeEventListener("pointerup", onUp);
    control.removeEventListener("pointercancel", onCancel);
    control.removeEventListener("mousedown", onMouseDown);
  };
}
