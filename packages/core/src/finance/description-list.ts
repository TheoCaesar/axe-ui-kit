import { cx } from "../utils/cx";
import type { FinanceVariant } from "./accounts";

export const DESCRIPTION_LIST_LAYOUTS = ["between", "side", "stacked"] as const;
/** "between": the values at the other side. "side": right after the names. "stacked": below them. */
export type DescriptionListLayout = (typeof DESCRIPTION_LIST_LAYOUTS)[number];
export const DESCRIPTION_LIST_SIZES = ["sm", "md", "lg"] as const;
export type DescriptionListSize = (typeof DESCRIPTION_LIST_SIZES)[number];
export interface DescriptionListOptions {
  layout?: DescriptionListLayout;
  /** Side by side, when there is room. */
  columns?: 1 | 2 | 3;
  size?: DescriptionListSize;
  /** Lines between the rows. */
  divided?: boolean;
  /** Every second row has a soft colour. */
  striped?: boolean;
  /** Default "none": only the text, for in a card. The others give it a box of its own. */
  variant?: FinanceVariant | "none";
  bordered?: boolean;
}
export const DESCRIPTION_LIST_CLASS = "nexa-description-list";
export function getDescriptionListClassName(options: DescriptionListOptions = {}): string {
  const { layout = "between", columns = 1, size = "md", variant = "none" } = options;
  const name = DESCRIPTION_LIST_CLASS;
  return cx(
    name,
    `${name}--${layout}`,
    `${name}--${size}`,
    columns > 1 && `${name}--columns-${columns}`,
    options.divided && `${name}--divided`,
    options.striped && `${name}--striped`,
    variant !== "none" && `nexa-finance-box nexa-finance-box--${variant}`,
    options.bordered && `${name}--bordered nexa-finance-box nexa-finance-box--bordered`,
  );
}
