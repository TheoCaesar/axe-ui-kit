import type { InputSize } from "../input/input";
import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Rating: give a number of stars, or show an average.
 *
 * Anatomy, when it can be changed:
 *
 *   fieldset-like div.nexa-rating             role="radiogroup"
 *     span.nexa-rating__label
 *     div.nexa-rating__items
 *       span.nexa-rating__item                one per star; --nexa-rating-fill says how much is filled
 *         span.nexa-rating__icon              the empty star
 *         span.nexa-rating__icon--filled      the full star on top, cut off
 *         input.nexa-rating__input            a native radio, invisible: one per star, two with halves
 *     span.nexa-rating__text                  optional: what the number means
 *     div.nexa-input__footer
 *
 * And with `readOnly`: the stars in a div with role="img", named "3.5 of 5".
 *
 * Native radios give the arrow keys, forms and screen readers for free.
 */

export const RATING_COLORS = ["warning", "primary", "accent", "danger", "success", "neutral"] as const;
export type RatingColor = (typeof RATING_COLORS)[number];

export interface RatingOptions {
  size?: InputSize;
  color?: RatingColor;
  /** How many stars. */
  max?: number;
  /** Half stars can be given too. */
  allowHalf?: boolean;
  /** Pressing the chosen star again takes it away. */
  clearable?: boolean;
  disabled?: boolean;
  /** Only shows a number, which can then be any part of a star. */
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
}

export type ResolvedRatingOptions = Required<RatingOptions>;

export const RATING_DEFAULTS: ResolvedRatingOptions = {
  size: "md",
  color: "warning",
  max: 5,
  allowHalf: false,
  clearable: false,
  disabled: false,
  readOnly: false,
  required: false,
  invalid: false,
};

export const RATING_CLASS = "nexa-rating";
/** A star that is filled in, 24×24 grid. */
export const RATING_ICON_PATH =
  "M12 2.6l2.9 5.9 6.5.95-4.7 4.6 1.1 6.45L12 17.45 6.2 20.5l1.1-6.45-4.7-4.6 6.5-.95z";

export function resolveRatingOptions(options: RatingOptions = {}): ResolvedRatingOptions {
  return resolveOptions(RATING_DEFAULTS, options);
}

export function getRatingClassName(options: RatingOptions = {}): string {
  const o = resolveRatingOptions(options);
  return cx(
    RATING_CLASS,
    `${RATING_CLASS}--${o.size}`,
    `${RATING_CLASS}--${o.color}`,
    o.disabled && `${RATING_CLASS}--disabled`,
    o.readOnly && `${RATING_CLASS}--readonly`,
    o.invalid && `${RATING_CLASS}--invalid`,
  );
}

/** The default name of a number of stars. */
export function getRatingLabel(value: number, max: number): string {
  return `${value} of ${max}`;
}

export interface RatingItem {
  /** 1 for the first star. */
  star: number;
  /** How much of it is filled, from 0 to 100. */
  fill: number;
  /** What can be chosen in it: the whole star, or a half and the whole. */
  choices: number[];
}

/** @param shown the value, or the number under the mouse */
export function getRatingItems(shown: number | null, options: RatingOptions = {}): RatingItem[] {
  const { max, allowHalf } = resolveRatingOptions(options);
  return Array.from({ length: max }, (_, index) => ({
    star: index + 1,
    fill: Math.round(Math.min(1, Math.max(0, (shown ?? 0) - index)) * 100),
    choices: allowHalf ? [index + 0.5, index + 1] : [index + 1],
  }));
}

/** Delete, Backspace and 0 take the stars away. */
export function isRatingClearKey(key: string): boolean {
  return key === "Delete" || key === "Backspace" || key === "0";
}
