import { getNextTabIndex, getTabsKeyAction } from "../tabs/tabs";
import { cx } from "../utils/cx";
import type { FocusableElement } from "../utils/focus";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Accordion: headings that show and hide the section below them.
 * Follows the APG pattern: https://www.w3.org/WAI/ARIA/apg/patterns/accordion/
 *
 * Anatomy:
 *
 *   div.nexa-accordion                      root, modifier classes
 *     div.nexa-accordion__item              data-state="open" | "closed"
 *       div.nexa-accordion__heading         role="heading", so screen readers can jump between them
 *         button.nexa-accordion__trigger    aria-expanded, aria-controls
 *           span.nexa-accordion__icon       optional icon
 *           span.nexa-accordion__text       the title, and .nexa-accordion__description
 *           span.nexa-accordion__chevron    turns when open
 *       div.nexa-accordion__panel           role="region", named by its trigger; `inert` when closed
 *         div.nexa-accordion__clip          hides the overflow while the height animates
 *           div.nexa-accordion__content     the padding and your content
 *
 * Closed panels stay in the page (their state survives). The value is always a
 * list of open items, also when only one can be open.
 *
 * Keyboard: Tab goes through the triggers, Enter/Space toggle (native button),
 * Up/Down/Home/End move between triggers.
 */

export const ACCORDION_VARIANTS = ["line", "contained", "separated", "plain"] as const;
export const ACCORDION_SIZES = ["sm", "md", "lg"] as const;
export const ACCORDION_CHEVRON_POSITIONS = ["end", "start"] as const;

export type AccordionVariant = (typeof ACCORDION_VARIANTS)[number];
export type AccordionSize = (typeof ACCORDION_SIZES)[number];
export type AccordionChevronPosition = (typeof ACCORDION_CHEVRON_POSITIONS)[number];
export type AccordionHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface AccordionOptions {
  /** "line": dividers. "contained": one box. "separated": a box per item. "plain": no lines. */
  variant?: AccordionVariant;
  size?: AccordionSize;
  chevronPosition?: AccordionChevronPosition;
  /** A border around the variants "line" and "plain". The other two always have one. */
  bordered?: boolean;
  /** Several items can be open at the same time. */
  multiple?: boolean;
  /** The last open item can be closed again. */
  collapsible?: boolean;
  disabled?: boolean;
  /** Level of the headings; pick the one that fits the page's outline. */
  headingLevel?: AccordionHeadingLevel;
}

export type ResolvedAccordionOptions = Required<AccordionOptions>;

export const ACCORDION_DEFAULTS: ResolvedAccordionOptions = {
  variant: "line",
  size: "md",
  chevronPosition: "end",
  bordered: false,
  multiple: false,
  collapsible: true,
  disabled: false,
  headingLevel: 3,
};

export const ACCORDION_CLASS = "nexa-accordion";
/** SVG path data (24×24, 2px stroke): a chevron pointing down. */
export const ACCORDION_CHEVRON_ICON_PATH = "m6 9 6 6 6-6";

export function resolveAccordionOptions(options: AccordionOptions = {}): ResolvedAccordionOptions {
  return resolveOptions(ACCORDION_DEFAULTS, options);
}

export function getAccordionClassName(options: AccordionOptions = {}): string {
  const o = resolveAccordionOptions(options);
  return cx(
    ACCORDION_CLASS,
    `${ACCORDION_CLASS}--${o.variant}`,
    `${ACCORDION_CLASS}--${o.size}`,
    o.chevronPosition === "start" && `${ACCORDION_CLASS}--chevron-start`,
    o.bordered && `${ACCORDION_CLASS}--bordered`,
  );
}

/** The open items after a click on `item`. Returns the same array when nothing changes. */
export function toggleAccordionValue(
  open: readonly string[],
  item: string,
  options: Pick<AccordionOptions, "multiple" | "collapsible"> = {},
): readonly string[] {
  const { multiple, collapsible } = resolveAccordionOptions(options);
  if (open.includes(item)) {
    if (!collapsible && open.length === 1) return open;
    return open.filter((value) => value !== item);
  }
  return multiple ? [...open, item] : [item];
}

export interface AccordionItemIds {
  trigger: string;
  panel: string;
}

export function getAccordionItemIds(baseId: string): AccordionItemIds {
  return { trigger: `${baseId}-trigger`, panel: `${baseId}-panel` };
}

export interface AccordionItemState {
  open: boolean;
  disabled?: boolean;
  /** Open, and not allowed to close (the only open item while `collapsible` is off). */
  locked?: boolean;
}

/** Works out the state of one item from the accordion's open values. */
export function getAccordionItemState(
  open: readonly string[],
  item: string,
  options: AccordionOptions,
  itemDisabled = false,
): Required<AccordionItemState> {
  const o = resolveAccordionOptions(options);
  const isOpen = open.includes(item);
  return {
    open: isOpen,
    disabled: o.disabled || itemDisabled,
    locked: isOpen && !o.collapsible && open.length === 1,
  };
}

export function getAccordionHeadingAttributes(options: AccordionOptions = {}) {
  return { role: "heading" as const, "aria-level": resolveAccordionOptions(options).headingLevel };
}

export function getAccordionTriggerAttributes(state: AccordionItemState, ids: AccordionItemIds) {
  return {
    type: "button" as const,
    id: ids.trigger,
    disabled: !!state.disabled,
    "aria-expanded": state.open ? ("true" as const) : ("false" as const),
    "aria-controls": ids.panel,
    "aria-disabled": state.locked ? ("true" as const) : undefined,
    "data-state": state.open ? ("open" as const) : ("closed" as const),
  };
}

export function getAccordionPanelAttributes(state: AccordionItemState, ids: AccordionItemIds) {
  return {
    id: ids.panel,
    role: "region" as const,
    "aria-labelledby": ids.trigger,
    inert: !state.open,
    "data-state": state.open ? ("open" as const) : ("closed" as const),
  };
}

/** The parts of a trigger's HTMLButtonElement used here. */
interface AccordionTriggerElement extends FocusableElement {
  readonly disabled: boolean;
}

/** Up/Down/Home/End: moves focus between the triggers of this accordion (not those of a nested one). */
export function handleAccordionKeyDown(
  event: { readonly key: string; readonly target: unknown; preventDefault(): void },
  root: { querySelectorAll(selector: string): ArrayLike<unknown> },
): void {
  const action = getTabsKeyAction(event.key, { orientation: "vertical" });
  if (!action) return;
  const triggers = (
    Array.from(root.querySelectorAll(`.${ACCORDION_CLASS}__trigger`)) as AccordionTriggerElement[]
  ).filter((trigger) => trigger.closest(`.${ACCORDION_CLASS}`) === root);
  const current = triggers.indexOf(event.target as AccordionTriggerElement);
  if (current === -1) return;
  event.preventDefault();
  triggers[getNextTabIndex(triggers, current, action)]?.focus();
}
