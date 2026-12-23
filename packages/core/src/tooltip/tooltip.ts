import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Tooltip, following the APG tooltip pattern:
 * https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/
 *
 * Anatomy:
 *
 *   button                       your element, aria-describedby → the tooltip while it is open
 *   div.nexa-tooltip              role="tooltip", in <body>, placed by positionFloating
 *     span.nexa-floating-arrow    optional arrow
 *
 * Opens after a short delay on hover, at once on keyboard focus, and after a
 * long press on touch screens (createHoverIntent). Escape or a click on the
 * trigger closes it. Focus never moves into a tooltip, so it must not contain
 * buttons or links; use a Popover for those.
 */

export const TOOLTIP_VARIANTS = ["inverse", "surface"] as const;
export const TOOLTIP_SIZES = ["sm", "md"] as const;

/** "inverse" is dark on a light page (and the reverse); "surface" looks like a small card. */
export type TooltipVariant = (typeof TOOLTIP_VARIANTS)[number];
export type TooltipSize = (typeof TOOLTIP_SIZES)[number];
/**
 * What the text is to the trigger. "description" adds to its name (a button
 * "Save" explained by "Ctrl+S"); "label" is its name (an icon-only button).
 */
export type TooltipRelationship = "description" | "label";

export interface TooltipOptions {
  variant?: TooltipVariant;
  size?: TooltipSize;
  arrow?: boolean;
  /** Wait before opening on hover, in ms. */
  openDelay?: number;
  /** Wait before closing, in ms. Gives the pointer time to reach the tooltip. */
  closeDelay?: number;
  /** Keep the tooltip open while the pointer is over it (needed for WCAG 1.4.13). */
  interactive?: boolean;
  relationship?: TooltipRelationship;
  disabled?: boolean;
}

export type ResolvedTooltipOptions = Required<TooltipOptions>;

export const TOOLTIP_DEFAULTS: ResolvedTooltipOptions = {
  variant: "inverse",
  size: "md",
  arrow: true,
  openDelay: 500,
  closeDelay: 120,
  interactive: true,
  relationship: "description",
  disabled: false,
};

export const TOOLTIP_CLASS = "nexa-tooltip";
/** The arrow of tooltips and popovers. */
export const FLOATING_ARROW_CLASS = "nexa-floating-arrow";

export function resolveTooltipOptions(options: TooltipOptions = {}): ResolvedTooltipOptions {
  return resolveOptions(TOOLTIP_DEFAULTS, options);
}

export function getTooltipClassName(options: TooltipOptions = {}): string {
  const o = resolveTooltipOptions(options);
  return cx(
    TOOLTIP_CLASS,
    `${TOOLTIP_CLASS}--${o.variant}`,
    `${TOOLTIP_CLASS}--${o.size}`,
    !o.interactive && `${TOOLTIP_CLASS}--passive`,
  );
}

export interface TooltipTriggerAttributes {
  "aria-describedby"?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

/**
 * ARIA for the trigger. `text` is the content when it is plain text: a label
 * then works even while the tooltip is closed. `describedBy` keeps ids the
 * trigger already had.
 */
export function getTooltipTriggerAttributes(
  options: TooltipOptions,
  state: { id: string; open: boolean; text?: string; describedBy?: string | null },
): TooltipTriggerAttributes {
  const { relationship } = resolveTooltipOptions(options);
  const { id, open, text, describedBy } = state;
  if (relationship === "label") {
    if (text) return { "aria-label": text };
    return open ? { "aria-labelledby": id } : {};
  }
  const ids = cx(describedBy, open && id);
  return ids ? { "aria-describedby": ids } : {};
}
