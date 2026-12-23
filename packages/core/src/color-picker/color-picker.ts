import { getInputClassName } from "../input/input";
import type { InputSize, InputVariant } from "../input/input";
import { cx } from "../utils/cx";
import type { EventSource } from "../utils/events";
import { Keys } from "../utils/keys";
import { formatColor, hsvToRgb, parseColor, type ColorFormat, type HSVA } from "./color";

/**
 * Headless ColorPicker: a text field for a colour, with a panel to pick it.
 *
 * Anatomy:
 *
 *   div.nexa-input.nexa-color-picker
 *     label.nexa-input__label
 *     div.nexa-input__control
 *       button.nexa-color-picker__trigger     a sample of the colour; opens the panel
 *       input.nexa-input__native
 *       button.nexa-date-picker__clear        shared with the DatePicker
 *     div.nexa-input__footer
 *   div.nexa-popover
 *     div.nexa-color-panel                    also a component of its own
 *       div.nexa-color-panel__area            saturation from left to right, lightness from bottom to top
 *         div.nexa-color-panel__thumb         role="slider"
 *       div.nexa-color-panel__bars
 *         button.nexa-color-panel__eyedropper only in browsers that have one
 *         input.nexa-color-panel__bar         native range: hue
 *         input.nexa-color-panel__bar         native range: alpha
 *       div.nexa-color-panel__swatches        ready-made colours
 */

export interface ColorPickerOptions {
  variant?: InputVariant;
  size?: InputSize;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  clearable?: boolean;
  fullWidth?: boolean;
}

export interface ColorPanelOptions {
  /** How the value is written. */
  format?: ColorFormat;
  /** Lets people choose how see-through it is. */
  alpha?: boolean;
  /** Ready-made colours: a list of texts, or with names. */
  swatches?: readonly (string | ColorSwatch)[];
  /** Only the ready-made colours can be chosen. */
  swatchesOnly?: boolean;
  disabled?: boolean;
}

export interface ColorSwatch {
  color: string;
  /** Read by screen readers: "Brand purple". */
  label?: string;
}

export interface ColorPickerLabels {
  /** Button that opens the panel, and the name of the panel. */
  open: string;
  clear: string;
  area: string;
  areaValue: (saturation: number, brightness: number) => string;
  hue: string;
  alpha: string;
  swatches: string;
  eyedropper: string;
}

export const COLOR_PICKER_LABELS: ColorPickerLabels = {
  open: "Choose colour",
  clear: "Clear",
  area: "Saturation and brightness",
  areaValue: (saturation, brightness) => `Saturation ${saturation}%, brightness ${brightness}%`,
  hue: "Hue",
  alpha: "Opacity",
  swatches: "Colours",
  eyedropper: "Pick a colour from the screen",
};

export const COLOR_PICKER_CLASS = "nexa-color-picker";
export const COLOR_PANEL_CLASS = "nexa-color-panel";
/** What the panel shows when nothing is chosen yet. */
export const COLOR_PICKER_START: HSVA = { h: 243, s: 69, v: 90, a: 1 };
export const COLOR_EYEDROPPER_ICON_PATH =
  "m2 22 1-1h3l9-9M3 21v-3l9-9M15 6l3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3z";

export function getColorPickerClassName(options: ColorPickerOptions = {}): string {
  return cx(getInputClassName(options), COLOR_PICKER_CLASS);
}

export function getColorPanelClassName(options: ColorPanelOptions = {}): string {
  return cx(COLOR_PANEL_CLASS, options.disabled && `${COLOR_PANEL_CLASS}--disabled`);
}

/** The text of a colour, without see-through when that can't be chosen. */
export function getColorValue(color: HSVA, options: ColorPanelOptions = {}): string {
  return formatColor(options.alpha ? color : { ...color, a: 1 }, options.format);
}

/**
 * The colour the panel shows for a value. Keeps what it showed when that is the
 * same colour: black and grey have no hue, and the bar would jump to red.
 */
export function syncColor(
  shown: HSVA,
  value: string | null | undefined,
  options: ColorPanelOptions = {},
): HSVA {
  if (value === getColorValue(shown, options)) return shown;
  const next = parseColor(value);
  if (!next) return shown;
  if (formatColor(next) === formatColor(options.alpha ? shown : { ...shown, a: 1 }))
    return { ...shown, a: next.a };
  return next.s === 0 ? { ...next, h: shown.h } : next;
}

/** What to do with typed text. `ignore`: not a colour, so show the old one again. */
export function commitColorText(
  text: string,
  options: ColorPanelOptions = {},
): { ignore: true } | { ignore: false; value: string | null } {
  if (text.trim() === "") return { ignore: false, value: null };
  const color = parseColor(text);
  return color ? { ignore: false, value: getColorValue(color, options) } : { ignore: true };
}

export function getColorSwatches(swatches: ColorPanelOptions["swatches"] = []): Required<ColorSwatch>[] {
  return swatches.map((one) => {
    const swatch = typeof one === "string" ? { color: one } : one;
    return { color: swatch.color, label: swatch.label ?? swatch.color };
  });
}

/** CSS variables for the panel: where the thumb is, and the colours of the bars. */
export function getColorPanelStyle(color: HSVA): Record<string, string> {
  const { r, g, b } = hsvToRgb(color);
  return {
    "--nexa-color-hue": `hsl(${Math.round(color.h)} 100% 50%)`,
    "--nexa-color-solid": `rgb(${r} ${g} ${b})`,
    "--nexa-color-x": `${color.s}%`,
    "--nexa-color-y": `${100 - color.v}%`,
  };
}

/** ARIA for the thumb in the square. It moves in two directions, which ARIA has no word for, so the text says it. */
export function getColorAreaAttributes(color: HSVA, labels: ColorPickerLabels, disabled = false) {
  const [saturation, brightness] = [Math.round(color.s), Math.round(color.v)];
  return {
    role: "slider" as const,
    tabIndex: disabled ? undefined : (0 as const),
    "aria-label": labels.area,
    "aria-valuemin": 0,
    "aria-valuemax": 100,
    "aria-valuenow": saturation,
    "aria-valuetext": labels.areaValue(saturation, brightness),
    "aria-disabled": disabled ? ("true" as const) : undefined,
  };
}

/** The colour after a key press on the thumb; null for other keys. Shift takes steps of 10. */
export function getColorAreaKeyColor(
  event: { readonly key: string; readonly shiftKey: boolean },
  color: HSVA,
): HSVA | null {
  const step = event.shiftKey ? 10 : 1;
  const to = (s: number, v: number): HSVA => ({
    ...color,
    s: Math.min(100, Math.max(0, s)),
    v: Math.min(100, Math.max(0, v)),
  });
  switch (event.key) {
    case Keys.ArrowLeft:
      return to(color.s - step, color.v);
    case Keys.ArrowRight:
      return to(color.s + step, color.v);
    case Keys.ArrowUp:
      return to(color.s, color.v + step);
    case Keys.ArrowDown:
      return to(color.s, color.v - step);
    case "PageUp":
      return to(color.s, color.v + 10);
    case "PageDown":
      return to(color.s, color.v - 10);
    case Keys.Home:
      return to(0, color.v);
    case Keys.End:
      return to(100, color.v);
    default:
      return null;
  }
}

interface AreaPointerEvent {
  readonly pointerId: number;
  readonly isPrimary: boolean;
  readonly button: number;
  readonly clientX: number;
  readonly clientY: number;
  preventDefault(): void;
}

export interface ColorAreaElement extends EventSource {
  getBoundingClientRect(): { left: number; top: number; width: number; height: number };
  setPointerCapture?(pointerId: number): void;
}

/** Pressing and dragging in the square. Gives saturation and lightness, 0 to 100. */
export function attachColorArea(
  area: ColorAreaElement,
  config: { isDisabled: () => boolean; onChange: (s: number, v: number) => void; onStart?: () => void },
): () => void {
  let dragging: number | null = null;
  const move = (event: AreaPointerEvent) => {
    const { left, top, width, height } = area.getBoundingClientRect();
    if (!width || !height) return;
    const part = (at: number, size: number) => Math.min(100, Math.max(0, (at / size) * 100));
    config.onChange(part(event.clientX - left, width), 100 - part(event.clientY - top, height));
  };
  const onDown = (event: AreaPointerEvent) => {
    if (config.isDisabled() || !event.isPrimary || event.button !== 0) return;
    dragging = event.pointerId;
    // From now on we also get the moves outside the square.
    area.setPointerCapture?.(event.pointerId);
    config.onStart?.();
    move(event);
  };
  const onMove = (event: AreaPointerEvent) => {
    if (dragging === event.pointerId) move(event);
  };
  const onEnd = (event: AreaPointerEvent) => {
    if (dragging === event.pointerId) dragging = null;
  };
  const onMouseDown = (event: AreaPointerEvent) => event.preventDefault();

  area.addEventListener("pointerdown", onDown);
  area.addEventListener("pointermove", onMove);
  area.addEventListener("pointerup", onEnd);
  area.addEventListener("pointercancel", onEnd);
  area.addEventListener("mousedown", onMouseDown);
  return () => {
    area.removeEventListener("pointerdown", onDown);
    area.removeEventListener("pointermove", onMove);
    area.removeEventListener("pointerup", onEnd);
    area.removeEventListener("pointercancel", onEnd);
    area.removeEventListener("mousedown", onMouseDown);
  };
}

type EyeDropperConstructor = new () => { open(): Promise<{ sRGBHex: string }> };

function getEyeDropper(): EyeDropperConstructor | undefined {
  return (globalThis as { EyeDropper?: EyeDropperConstructor }).EyeDropper;
}

/** Only Chrome and Edge have an eyedropper so far. */
export function hasEyeDropper(): boolean {
  return getEyeDropper() !== undefined;
}

/** Lets the user pick a colour anywhere on the screen. Null when they press Escape. */
export async function pickScreenColor(): Promise<HSVA | null> {
  const EyeDropper = getEyeDropper();
  if (!EyeDropper) return null;
  try {
    return parseColor((await new EyeDropper().open()).sRGBHex);
  } catch {
    return null;
  }
}
