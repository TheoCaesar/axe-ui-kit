import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Card: a box that groups what belongs together.
 *
 * Anatomy (every part is optional):
 *
 *   div.nexa-card                       variant, size and orientation classes
 *     div.nexa-card__media              picture or video, up to the edges of the card
 *     div.nexa-card__header
 *       div.nexa-card__start            avatar or icon
 *       div.nexa-card__heading
 *         h3.nexa-card__title
 *         p.nexa-card__description
 *       div.nexa-card__action           a button or menu at the end
 *     div.nexa-card__body
 *     div.nexa-card__footer             buttons
 *
 * A card you can click: don't put the whole card in a link or button, because a
 * screen reader would then read all of it as one long name, and buttons inside
 * a button are not allowed. Put `nexa-card__link` on the link or button in the
 * title. Its ::after covers the card, so all of it can be clicked, while the
 * buttons in the header and footer stay above it and keep working.
 */

export const CARD_VARIANTS = ["outline", "elevated", "filled", "plain"] as const;
export const CARD_SIZES = ["sm", "md", "lg"] as const;
export const CARD_ORIENTATIONS = ["vertical", "horizontal"] as const;
export const CARD_FOOTER_ALIGNS = ["start", "center", "end", "between"] as const;

/** "outline" has a border, "elevated" a shadow, "filled" a grey background and "plain" only its spacing. */
export type CardVariant = (typeof CARD_VARIANTS)[number];
export type CardSize = (typeof CARD_SIZES)[number];
/** "horizontal" puts the media next to the text; on a narrow screen it goes back on top. */
export type CardOrientation = (typeof CARD_ORIENTATIONS)[number];
export type CardFooterAlign = (typeof CARD_FOOTER_ALIGNS)[number];
export type CardTitleLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface CardOptions {
  /** "outline": a border. "elevated": a shadow. "filled": a grey background. "plain": only the spacing. */
  variant?: CardVariant;
  /** How much space there is inside. */
  size?: CardSize;
  /** "horizontal" puts the media next to the text. On a narrow screen it goes back on top. */
  orientation?: CardOrientation;
  /** Lines between the header, the body and the footer. */
  divided?: boolean;
  /** Shows that this card is chosen. Tell screen readers too, with `aria-pressed` on a CardLink button. */
  selected?: boolean;
}

export type ResolvedCardOptions = Required<CardOptions>;

export const CARD_DEFAULTS: ResolvedCardOptions = {
  variant: "outline",
  size: "md",
  orientation: "vertical",
  divided: false,
  selected: false,
};

export const CARD_CLASS = "nexa-card";
export const CARD_LINK_CLASS = `${CARD_CLASS}__link`;

export function resolveCardOptions(options: CardOptions = {}): ResolvedCardOptions {
  return resolveOptions(CARD_DEFAULTS, options);
}

export function getCardClassName(options: CardOptions = {}): string {
  const o = resolveCardOptions(options);
  return cx(
    CARD_CLASS,
    `${CARD_CLASS}--${o.variant}`,
    `${CARD_CLASS}--${o.size}`,
    `${CARD_CLASS}--${o.orientation}`,
    o.divided && `${CARD_CLASS}--divided`,
    o.selected && `${CARD_CLASS}--selected`,
  );
}

export function getCardFooterClassName(align: CardFooterAlign = "start"): string {
  return cx(`${CARD_CLASS}__footer`, `${CARD_CLASS}__footer--${align}`);
}
