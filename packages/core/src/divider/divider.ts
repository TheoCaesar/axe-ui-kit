import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Divider: a line between things, with an optional text in it.
 *
 * Anatomy:
 *
 *   div.nexa-divider                    role="separator"; the lines are its ::before and ::after
 *     span.nexa-divider__label          optional: "or", a date, an icon
 *
 * Screen readers: a separator hides what is inside it, so a divider with a
 * label has no role and its text is read as normal text. `decorative` hides
 * the line completely, for when it is only there for the looks.
 */

export const DIVIDER_ORIENTATIONS = ["horizontal", "vertical"] as const;
export const DIVIDER_VARIANTS = ["solid", "dashed", "dotted"] as const;
export const DIVIDER_SIZES = ["sm", "md", "lg"] as const;
export const DIVIDER_SPACINGS = ["none", "sm", "md", "lg"] as const;
export const DIVIDER_INSETS = ["none", "start", "end", "both"] as const;
export const DIVIDER_LABEL_POSITIONS = ["start", "center", "end"] as const;

export type DividerOrientation = (typeof DIVIDER_ORIENTATIONS)[number];
export type DividerVariant = (typeof DIVIDER_VARIANTS)[number];
export type DividerSize = (typeof DIVIDER_SIZES)[number];
export type DividerSpacing = (typeof DIVIDER_SPACINGS)[number];
export type DividerInset = (typeof DIVIDER_INSETS)[number];
export type DividerLabelPosition = (typeof DIVIDER_LABEL_POSITIONS)[number];

export interface DividerOptions {
  orientation?: DividerOrientation;
  variant?: DividerVariant;
  /** How thick the line is: 1, 2 or 4 pixels. */
  size?: DividerSize;
  /** Space before and after the line. */
  spacing?: DividerSpacing;
  /** Keeps the line away from the edge, on one side or both. */
  inset?: DividerInset;
  /** Where the label is on the line. */
  labelPosition?: DividerLabelPosition;
  /** Hides the line from screen readers, when it is only there for the looks. */
  decorative?: boolean;
}

export type ResolvedDividerOptions = Required<DividerOptions>;

export const DIVIDER_DEFAULTS: ResolvedDividerOptions = {
  orientation: "horizontal",
  variant: "solid",
  size: "sm",
  spacing: "none",
  inset: "none",
  labelPosition: "center",
  decorative: false,
};

export const DIVIDER_CLASS = "nexa-divider";

export function resolveDividerOptions(options: DividerOptions = {}): ResolvedDividerOptions {
  return resolveOptions(DIVIDER_DEFAULTS, options);
}

export function getDividerClassName(options: DividerOptions = {}, hasLabel = false): string {
  const o = resolveDividerOptions(options);
  return cx(
    DIVIDER_CLASS,
    `${DIVIDER_CLASS}--${o.orientation}`,
    `${DIVIDER_CLASS}--${o.variant}`,
    `${DIVIDER_CLASS}--${o.size}`,
    o.spacing !== "none" && `${DIVIDER_CLASS}--spacing-${o.spacing}`,
    o.inset !== "none" && `${DIVIDER_CLASS}--inset-${o.inset}`,
    hasLabel && `${DIVIDER_CLASS}--labelled`,
    hasLabel && `${DIVIDER_CLASS}--label-${o.labelPosition}`,
  );
}

export interface DividerAttributes {
  role?: "separator" | "none";
  "aria-orientation"?: "vertical";
}

export function getDividerAttributes(options: DividerOptions = {}, hasLabel = false): DividerAttributes {
  const o = resolveDividerOptions(options);
  if (hasLabel) return {};
  if (o.decorative) return { role: "none" };
  // Horizontal is what a separator is without aria-orientation.
  return o.orientation === "vertical"
    ? { role: "separator", "aria-orientation": "vertical" }
    : { role: "separator" };
}
