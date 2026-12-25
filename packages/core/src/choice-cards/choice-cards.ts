import { cx } from "../utils/cx";
import { Keys } from "../utils/keys";

/**
 * Headless ChoiceCards: choose one or more things, each with room for an icon,
 * a text and a price. Real radio buttons or checkboxes, stretched over the card.
 *
 *   fieldset.nexa-choice-cards               role="radiogroup" for one, "group" for more
 *     legend.nexa-choice-cards__label
 *     div.nexa-choice-cards__items           a grid
 *       label.nexa-choice-card               data-checked
 *         input.nexa-choice-card__input      type="radio" or "checkbox"
 *         span.nexa-choice-card__mark        the circle or the tick box
 *         span.nexa-choice-card__media
 *         span.nexa-choice-card__text        title and description
 *         span.nexa-choice-card__end         a price or a badge
 *     p.nexa-choice-cards__helper | p.nexa-choice-cards__error
 */

export const CHOICE_CARDS_VARIANTS = ["filled", "elevated", "plain"] as const;
export const CHOICE_CARDS_SIZES = ["sm", "md", "lg"] as const;
export const CHOICE_CARDS_MARKS = ["start", "end", "none"] as const;
export const CHOICE_CARDS_LAYOUTS = ["row", "stacked"] as const;
export const CHOICE_CARDS_COLORS = ["primary", "accent", "success", "neutral"] as const;
export type ChoiceCardsVariant = (typeof CHOICE_CARDS_VARIANTS)[number];
export type ChoiceCardsSize = (typeof CHOICE_CARDS_SIZES)[number];
export type ChoiceCardsMark = (typeof CHOICE_CARDS_MARKS)[number];
export type ChoiceCardsLayout = (typeof CHOICE_CARDS_LAYOUTS)[number];
export type ChoiceCardsColor = (typeof CHOICE_CARDS_COLORS)[number];

export interface ChoiceCardsOptions {
  /** "filled": a soft colour. "elevated": white with a shadow. "plain": no box until it is chosen. */
  variant?: ChoiceCardsVariant;
  size?: ChoiceCardsSize;
  /** Of the card that is chosen. */
  color?: ChoiceCardsColor;
  /** Where the circle or the tick box is. */
  mark?: ChoiceCardsMark;
  /** "row": icon next to the text. "stacked": above it. */
  layout?: ChoiceCardsLayout;
  /** Cards next to each other. Default: as many as fit. */
  columns?: number;
  /** A thin line around every card. */
  bordered?: boolean;
  /** Choose more than one. */
  multiple?: boolean;
  /** With `multiple`: no more than this many. */
  max?: number;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
}

export const CHOICE_CARDS_CLASS = "nexa-choice-cards";
export const CHOICE_CARD_CLASS = "nexa-choice-card";
export const CHOICE_CARD_CHECK_ICON_PATH = "M20 6 9 17l-5-5";

export function getChoiceCardsClassName(options: ChoiceCardsOptions = {}): string {
  const { variant = "filled", size = "md", color = "primary", mark = "end", layout = "row" } = options;
  return cx(
    CHOICE_CARDS_CLASS,
    `${CHOICE_CARDS_CLASS}--${variant}`,
    `${CHOICE_CARDS_CLASS}--${size}`,
    `${CHOICE_CARDS_CLASS}--${color}`,
    `${CHOICE_CARDS_CLASS}--mark-${mark}`,
    `${CHOICE_CARDS_CLASS}--${layout}`,
    options.bordered && `${CHOICE_CARDS_CLASS}--bordered`,
    options.disabled && `${CHOICE_CARDS_CLASS}--disabled`,
    options.readOnly && `${CHOICE_CARDS_CLASS}--readonly`,
    options.invalid && `${CHOICE_CARDS_CLASS}--invalid`,
  );
}

/** What is chosen after pressing a card. */
export function getNextChoices(
  values: readonly string[],
  value: string,
  { multiple = false, max }: Pick<ChoiceCardsOptions, "multiple" | "max"> = {},
): readonly string[] {
  if (!multiple) return [value];
  if (values.includes(value)) return values.filter((one) => one !== value);
  return max !== undefined && values.length >= max ? values : [...values, value];
}

/** Can this card be pressed? With `max` the others go off once enough are chosen. */
export function isChoiceDisabled(
  values: readonly string[],
  value: string,
  options: ChoiceCardsOptions,
  disabled = false,
): boolean {
  const full = !!options.multiple && options.max !== undefined && values.length >= options.max;
  return !!options.disabled || disabled || (full && !values.includes(value));
}

/** Read-only: the arrow keys of a radio button would still change it. */
export const blocksChoiceKey = (key: string, options: ChoiceCardsOptions): boolean =>
  !!options.readOnly &&
  ([Keys.Space, Keys.ArrowUp, Keys.ArrowDown, Keys.ArrowLeft, Keys.ArrowRight] as string[]).includes(key);
