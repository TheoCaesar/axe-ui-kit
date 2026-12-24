import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Link: text that goes to another page.
 *
 *   a.nexa-link                 modifier classes
 *     svg.nexa-link__external   an arrow, when it opens a new tab
 *     span.nexa-visually-hidden "(opens in a new tab)", for screen readers
 *
 * A link goes somewhere, a button does something. A link that has to look like
 * a button is LinkButton (React) or `a[nexaButton]` (Angular).
 */

export const LINK_COLORS = ["primary", "accent", "neutral", "danger", "inherit"] as const;
export const LINK_UNDERLINES = ["always", "hover", "none"] as const;

export type LinkColor = (typeof LINK_COLORS)[number];
export type LinkUnderline = (typeof LINK_UNDERLINES)[number];

export interface LinkOptions {
  /** "inherit" takes the colour of the text around it. */
  color?: LinkColor;
  /** In a sentence, keep "always": colour alone doesn't tell everybody that it is a link. */
  underline?: LinkUnderline;
  /** Opens a new tab, shows an arrow, and tells screen readers so. */
  external?: boolean;
  /** Looks faded and goes nowhere. */
  disabled?: boolean;
}

export const LINK_DEFAULTS: Required<LinkOptions> = {
  color: "primary",
  underline: "always",
  external: false,
  disabled: false,
};
export const LINK_CLASS = "nexa-link";
export const LINK_EXTERNAL_LABEL = "(opens in a new tab)";
/** SVG path data (24×24, 2px stroke): an arrow out of a corner. */
export const LINK_EXTERNAL_ICON_PATH = "M7 17 17 7M8 7h9v9";

export function getLinkClassName(options: LinkOptions = {}): string {
  const o = resolveOptions(LINK_DEFAULTS, options);
  return cx(
    LINK_CLASS,
    `${LINK_CLASS}--${o.color}`,
    `${LINK_CLASS}--underline-${o.underline}`,
    o.disabled && `${LINK_CLASS}--disabled`,
  );
}

export interface LinkTarget {
  href?: string;
  target?: string;
  rel?: string;
}

/**
 * What goes on the <a>. A new tab gets `rel="noopener noreferrer"`, so the
 * other page can't reach this one. A link that is off has no `href`, which
 * also takes it out of the Tab order.
 */
export function getLinkAttributes(
  link: LinkTarget,
  options: Pick<LinkOptions, "external" | "disabled"> = {},
) {
  const target = link.target ?? (options.external ? "_blank" : undefined);
  return {
    href: options.disabled ? undefined : link.href,
    target,
    rel: link.rel ?? (target === "_blank" ? "noopener noreferrer" : undefined),
    role: options.disabled ? ("link" as const) : undefined,
    "aria-disabled": options.disabled ? ("true" as const) : undefined,
  };
}
