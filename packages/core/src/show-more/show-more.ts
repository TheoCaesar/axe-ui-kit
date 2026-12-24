import { watchSize } from "../utils/scroll";

/**
 * Headless TruncatedText and ShowMore: a few lines of a long text, or the
 * first rows of a long list, with a button for the rest.
 *
 *   div.nexa-truncated                  div.nexa-show-more
 *     div.nexa-truncated__text            div.nexa-show-more__items    your list
 *     button.nexa-link                    button.nexa-button           aria-expanded
 *
 * What is hidden stays in the page, so nothing is loaded again.
 */

export const TRUNCATED_CLASS = "nexa-truncated";
export const SHOW_MORE_CLASS = "nexa-show-more";
/** On rows that wait behind the button. */
export const SHOW_MORE_HIDDEN_ATTRIBUTE = "data-nexa-more-hidden";

export const TRUNCATED_LABELS = { more: "Show more", less: "Show less" };
export type TruncatedLabels = typeof TRUNCATED_LABELS;

export interface ShowMoreLabels {
  /** Gets the number of rows that the button will show. */
  more: (count: number) => string;
  less: string;
}
export const SHOW_MORE_LABELS: ShowMoreLabels = {
  more: (count) => `Show ${count} more`,
  less: "Show less",
};

interface TextElement {
  readonly scrollHeight: number;
  readonly clientHeight: number;
}

/** Tells if a text is longer than its lines, and again when the width changes. Returns the cleanup. */
export function watchTruncation(text: TextElement, onChange: (truncated: boolean) => void): () => void {
  // One px of room, because browsers round these.
  const check = () => onChange(text.scrollHeight > text.clientHeight + 1);
  check();
  return watchSize([text], check);
}

/** How many rows to show after a press. All of them, or `step` more. */
export function getNextShown(shown: number, total: number, step?: number): number {
  return step && step > 0 ? Math.min(total, shown + step) : total;
}

interface Row {
  toggleAttribute(name: string, on: boolean): void;
  hasAttribute(name: string): boolean;
  setAttribute(name: string, value: string): void;
  readonly tabIndex: number;
  querySelector(selector: string): { focus(): void } | null;
  focus(): void;
}
interface RowList {
  readonly children: ArrayLike<unknown>;
}

/** The rows: the children of the list inside the box, or of the box itself when there is no list. */
export function getShowMoreRows(box: RowList): Row[] {
  const list = box.children.length === 1 ? (box.children[0] as RowList) : box;
  return Array.from(list.children) as Row[];
}

declare const MutationObserver: new (callback: () => void) => {
  observe(node: unknown, options: { childList: boolean; subtree: boolean }): void;
  disconnect(): void;
};

/** Hides the rows after the first `shown`, also those that are added later. Returns the cleanup. */
export function attachShowMore(box: RowList, shown: number, onCount: (total: number) => void): () => void {
  const update = () => {
    const rows = getShowMoreRows(box);
    rows.forEach((row, i) => {
      const hide = i >= shown;
      if (row.hasAttribute(SHOW_MORE_HIDDEN_ATTRIBUTE) !== hide)
        row.toggleAttribute(SHOW_MORE_HIDDEN_ATTRIBUTE, hide);
    });
    onCount(rows.length);
  };
  update();
  const observer = new MutationObserver(update);
  observer.observe(box, { childList: true, subtree: true });
  return () => observer.disconnect();
}

/** After "show more": the keyboard goes on at the first new row. */
export function focusShowMoreRow(box: RowList, index: number): void {
  const row = getShowMoreRows(box)[index];
  if (!row) return;
  const inside = row.querySelector("a[href], button:not([disabled])");
  if (inside) {
    inside.focus();
    return;
  }
  if (row.tabIndex < 0 && !row.hasAttribute("tabindex")) row.setAttribute("tabindex", "-1");
  row.focus();
}
