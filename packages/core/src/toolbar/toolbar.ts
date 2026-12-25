import { cx } from "../utils/cx";
import type { EventSource } from "../utils/events";
import { nextFrame } from "../utils/motion";
import { attachRovingFocus, type RovingContainer } from "../utils/roving-focus";
import { getSurfaceClassName, type SurfaceOptions } from "../utils/surface";

/**
 * Headless Toolbar: buttons, toggles and fields that belong together, such as
 * above a text editor. https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/
 *
 *   div.nexa-toolbar[role=toolbar]
 *     div.nexa-toolbar__items
 *       div.nexa-toolbar__group[role=group]
 *       div.nexa-toolbar__separator[role=separator]
 *       div.nexa-toolbar__spacer                      pushes what follows to the end
 *     button.nexa-toolbar__more                       overflow="more", when not everything fits
 *
 * Keyboard: the bar is one Tab stop. The arrow keys go from button to button,
 * Home and End to the ends. A text field keeps its own arrow keys.
 */

export const TOOLBAR_SIZES = ["sm", "md", "lg"] as const;
export const TOOLBAR_ORIENTATIONS = ["horizontal", "vertical"] as const;
export const TOOLBAR_OVERFLOWS = ["wrap", "scroll", "more"] as const;
export type ToolbarSize = (typeof TOOLBAR_SIZES)[number];
export type ToolbarOrientation = (typeof TOOLBAR_ORIENTATIONS)[number];
export type ToolbarOverflow = (typeof TOOLBAR_OVERFLOWS)[number];

export interface ToolbarOptions extends SurfaceOptions {
  /** Also for the buttons in it. */
  size?: ToolbarSize;
  orientation?: ToolbarOrientation;
  /**
   * What happens when not everything fits. "wrap": on a next line. "scroll": it scrolls sideways.
   * "more": the rest goes behind a button.
   */
  overflow?: ToolbarOverflow;
  /** As wide as what is in it. */
  fit?: boolean;
}

export const TOOLBAR_CLASS = "nexa-toolbar";
export const TOOLBAR_MORE_ICON_PATH = "M5 12h.01M12 12h.01M19 12h.01";
export const TOOLBAR_LABELS = { more: "More options", less: "Fewer options" };
export type ToolbarLabels = typeof TOOLBAR_LABELS;

export function getToolbarClassName(options: ToolbarOptions = {}, expanded = false): string {
  const { size = "md", orientation = "horizontal", overflow = "wrap", fit } = options;
  return cx(
    getSurfaceClassName(TOOLBAR_CLASS, options),
    `${TOOLBAR_CLASS}--${size}`,
    `${TOOLBAR_CLASS}--${orientation}`,
    `${TOOLBAR_CLASS}--${overflow}`,
    fit && `${TOOLBAR_CLASS}--fit`,
    expanded && `${TOOLBAR_CLASS}--expanded`,
  );
}

/** Buttons and the like. Text fields are left out: they need the arrow keys, and have a Tab stop of their own. */
const ITEMS =
  ":is(button, a[href], [role='combobox']:not(input), input[type='checkbox'], input[type='radio'])" +
  ":not([data-toolbar-hidden], [data-toolbar-hidden] *, .nexa-listbox *, .nexa-popover *, .nexa-menu *)";

/** One Tab stop, and arrow keys inside. Returns the cleanup. */
export function attachToolbar(
  bar: RovingContainer,
  getOptions: () => ToolbarOptions,
  isRtl: () => boolean,
): () => void {
  return attachRovingFocus(bar, {
    selector: ITEMS,
    getOrientation: () => getOptions().orientation ?? "horizontal",
    isRtl,
  });
}

interface OverflowItem {
  readonly offsetWidth: number;
  toggleAttribute(name: string, on: boolean): void;
}
interface OverflowBox extends EventSource {
  readonly children: ArrayLike<unknown>;
  readonly clientWidth: number;
}
declare const ResizeObserver: new (callback: () => void) => {
  observe(element: unknown): void;
  disconnect(): void;
};
declare const MutationObserver: new (callback: () => void) => {
  observe(element: unknown, options: { childList: boolean }): void;
  disconnect(): void;
};

/** How many of these fit in the width, with the gap between them. */
export function countFitting(widths: readonly number[], room: number, gap: number): number {
  let used = 0;
  for (let i = 0; i < widths.length; i++) {
    used += widths[i]! + (i ? gap : 0);
    if (used > room + 0.5) return i;
  }
  return widths.length;
}

/**
 * Marks what doesn't fit with `data-toolbar-hidden`, so that the CSS hides it
 * until "more" is open. Returns the cleanup.
 */
export function attachToolbarOverflow(
  items: OverflowBox,
  options: { getGap: () => number; isExpanded: () => boolean; onChange: (hidden: number) => void },
): () => void {
  let cancel = () => {};
  let last = -1;
  const getItems = () => Array.from(items.children) as OverflowItem[];
  const update = () => {
    const all = getItems();
    for (const item of all) item.toggleAttribute("data-toolbar-hidden", false);
    if (options.isExpanded()) return;
    const fits = countFitting(
      all.map((item) => item.offsetWidth),
      items.clientWidth,
      options.getGap(),
    );
    all.forEach((item, i) => item.toggleAttribute("data-toolbar-hidden", i >= fits));
    const hidden = all.length - fits;
    if (hidden === last) return;
    last = hidden;
    options.onChange(hidden);
  };
  const plan = () => {
    cancel();
    cancel = nextFrame(update);
  };
  const size = new ResizeObserver(plan);
  size.observe(items);
  const content = new MutationObserver(plan);
  content.observe(items, { childList: true });
  update();
  return () => {
    cancel();
    size.disconnect();
    content.disconnect();
    for (const item of getItems()) item.toggleAttribute("data-toolbar-hidden", false);
  };
}
