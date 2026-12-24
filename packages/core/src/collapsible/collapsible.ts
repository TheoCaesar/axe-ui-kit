import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Collapsible: one button that shows and hides what is below it.
 * https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
 *
 *   div.nexa-collapsible                 data-state="open" | "closed"
 *     button.nexa-collapsible__trigger   aria-expanded, aria-controls
 *       span.nexa-collapsible__icon      optional
 *       span.nexa-collapsible__text      the label, and __description
 *       span.nexa-collapsible__chevron   turns when open
 *     div.nexa-collapsible__panel        `inert` when closed
 *       div.nexa-collapsible__clip       hides the overflow while the height animates
 *         div.nexa-collapsible__content
 *
 * Several that belong together are an Accordion.
 */

export const COLLAPSIBLE_VARIANTS = ["plain", "subtle", "outline"] as const;
export const COLLAPSIBLE_SIZES = ["sm", "md", "lg"] as const;
export const COLLAPSIBLE_CHEVRON_POSITIONS = ["end", "start", "none"] as const;
export type CollapsibleVariant = (typeof COLLAPSIBLE_VARIANTS)[number];
export type CollapsibleSize = (typeof COLLAPSIBLE_SIZES)[number];
export type CollapsibleChevronPosition = (typeof COLLAPSIBLE_CHEVRON_POSITIONS)[number];

export interface CollapsibleOptions {
  /** "plain": only the text. "subtle": a soft background. "outline": a white box with a line around it. */
  variant?: CollapsibleVariant;
  size?: CollapsibleSize;
  chevronPosition?: CollapsibleChevronPosition;
  /** The button is as wide as its text, not as its container. */
  inline?: boolean;
  /** A thin line around "subtle", for a place where its colour alone is not enough. */
  bordered?: boolean;
}
export const COLLAPSIBLE_DEFAULTS: Required<CollapsibleOptions> = {
  variant: "plain",
  size: "md",
  chevronPosition: "end",
  inline: false,
  bordered: false,
};
export const COLLAPSIBLE_CLASS = "nexa-collapsible";

export function getCollapsibleClassName(options: CollapsibleOptions = {}): string {
  const o = resolveOptions(COLLAPSIBLE_DEFAULTS, options);
  return cx(
    COLLAPSIBLE_CLASS,
    `${COLLAPSIBLE_CLASS}--${o.variant}`,
    `${COLLAPSIBLE_CLASS}--${o.size}`,
    o.chevronPosition === "start" && `${COLLAPSIBLE_CLASS}--chevron-start`,
    o.inline && `${COLLAPSIBLE_CLASS}--inline`,
    o.bordered && `${COLLAPSIBLE_CLASS}--bordered`,
  );
}

export function getCollapsibleTriggerAttributes(open: boolean, panelId: string) {
  return {
    type: "button" as const,
    "aria-expanded": open ? ("true" as const) : ("false" as const),
    "aria-controls": panelId,
  };
}
