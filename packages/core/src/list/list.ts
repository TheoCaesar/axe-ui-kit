import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless List: rows of text with room for an icon, a second line and a
 * button. For columns, sorting or many rows, use a DataTable.
 *
 * Anatomy:
 *
 *   ul|ol.nexa-list                     role="list", variant, size and marker classes
 *     li.nexa-list__item
 *       div|button|a.nexa-list__main    what is pressed, when the row can be
 *         span.nexa-list__start         optional icon, avatar or picture
 *         span.nexa-list__text
 *           span.nexa-list__title
 *           span.nexa-list__description optional second line
 *         span.nexa-list__end           optional: a date, a badge
 *       div.nexa-list__action           optional buttons, next to the row's own button
 *     li.nexa-list__group               a heading with its own list
 *       div|button.nexa-list__heading   a button when the group can close
 *       ul.nexa-list__sub
 *
 * role="list" looks double, but Safari doesn't call a list without bullets a
 * list otherwise.
 */

export const LIST_VARIANTS = ["plain", "outline", "separated"] as const;
export const LIST_SIZES = ["sm", "md", "lg"] as const;
export const LIST_MARKERS = ["none", "disc", "decimal", "check"] as const;

export type ListVariant = (typeof LIST_VARIANTS)[number];
export type ListSize = (typeof LIST_SIZES)[number];
export type ListMarker = (typeof LIST_MARKERS)[number];

export interface ListOptions {
  /** "plain": no box. "outline": one box around all rows. "separated": a box per row. */
  variant?: ListVariant;
  size?: ListSize;
  /** Lines between the rows. */
  divided?: boolean;
  /** What is before every row: nothing, a dot, a number or a tick. An ordered list starts with numbers. */
  marker?: ListMarker;
}

export type ResolvedListOptions = Required<ListOptions>;

export const LIST_DEFAULTS: ResolvedListOptions = {
  variant: "plain",
  size: "md",
  divided: false,
  marker: "none",
};

export const LIST_CLASS = "nexa-list";

export function resolveListOptions(options: ListOptions = {}, ordered = false): ResolvedListOptions {
  const o = resolveOptions(LIST_DEFAULTS, options);
  return { ...o, marker: options.marker ?? (ordered ? "decimal" : LIST_DEFAULTS.marker) };
}

export function getListClassName(options: ListOptions = {}, ordered = false): string {
  const o = resolveListOptions(options, ordered);
  return cx(
    LIST_CLASS,
    `${LIST_CLASS}--${o.variant}`,
    `${LIST_CLASS}--${o.size}`,
    o.divided && `${LIST_CLASS}--divided`,
    o.marker !== "none" && `${LIST_CLASS}--marker ${LIST_CLASS}--${o.marker}`,
  );
}

export interface ListItemState {
  /** The row can be pressed: a button or a link. */
  interactive?: boolean;
  /** The current row, such as the open message. */
  selected?: boolean;
  disabled?: boolean;
}

export function getListItemClassName(state: ListItemState = {}): string {
  return cx(
    `${LIST_CLASS}__item`,
    state.interactive && `${LIST_CLASS}__item--interactive`,
    state.selected && `${LIST_CLASS}__item--selected`,
    state.disabled && `${LIST_CLASS}__item--disabled`,
  );
}

export interface ListGroupIds {
  heading: string;
  list: string;
}

export function getListGroupIds(baseId: string): ListGroupIds {
  return { heading: `${baseId}-heading`, list: `${baseId}-list` };
}

export function getListGroupClassName(open: boolean, collapsible: boolean): string {
  return cx(
    `${LIST_CLASS}__group`,
    collapsible && `${LIST_CLASS}__group--collapsible`,
    collapsible && open && `${LIST_CLASS}__group--open`,
  );
}

/** Path data (24×24 grid, 2px stroke) of the arrow of a group that can close. */
export const LIST_CHEVRON_ICON_PATH = "M6 9l6 6 6-6";
