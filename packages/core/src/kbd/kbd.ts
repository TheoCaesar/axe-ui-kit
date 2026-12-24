import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Kbd: a key, or keys that are pressed together.
 *
 *   span.nexa-kbd       the group, modifier classes
 *     kbd.nexa-kbd__key one per key
 *
 * `formatShortcut` turns "mod+k" into the keys of the user's own computer.
 */

export const KBD_SIZES = ["sm", "md", "lg"] as const;
export const KBD_VARIANTS = ["raised", "flat"] as const;
export type KbdSize = (typeof KBD_SIZES)[number];
export type KbdVariant = (typeof KBD_VARIANTS)[number];

export interface KbdOptions {
  size?: KbdSize;
  /** "raised" looks like a real key. */
  variant?: KbdVariant;
  /** A thin line around it, for a place where its colour alone is not enough. */
  bordered?: boolean;
}
export const KBD_DEFAULTS: Required<KbdOptions> = { size: "md", variant: "raised", bordered: false };
export const KBD_CLASS = "nexa-kbd";

export function getKbdClassName(options: KbdOptions = {}): string {
  const o = resolveOptions(KBD_DEFAULTS, options);
  return cx(
    KBD_CLASS,
    `${KBD_CLASS}--${o.size}`,
    `${KBD_CLASS}--${o.variant}`,
    o.bordered && `${KBD_CLASS}--bordered`,
  );
}
