/**
 * Headless SkipLink and VisuallyHidden.
 *
 * A skip link is the first thing the Tab key reaches: it jumps past the menu
 * to the content. It is out of sight until it has focus.
 * https://www.w3.org/WAI/WCAG22/Techniques/general/G1
 *
 * Visually hidden text is read by screen readers, but takes no place on screen.
 */

export const SKIP_LINK_CLASS = "nexa-skip-link";
export const SKIP_LINK_LABEL = "Skip to content";
export const VISUALLY_HIDDEN_CLASS = "nexa-visually-hidden";

export function getVisuallyHiddenClassName(focusable = false): string {
  return focusable ? `${VISUALLY_HIDDEN_CLASS} ${VISUALLY_HIDDEN_CLASS}--focusable` : VISUALLY_HIDDEN_CLASS;
}

interface JumpTarget {
  hasAttribute(name: string): boolean;
  setAttribute(name: string, value: string): void;
  readonly tabIndex: number;
  focus(options?: { preventScroll?: boolean }): void;
}

/**
 * Puts the focus on the element an "#id" link goes to, also when it can't have
 * focus by itself. Browsers scroll there, but not all of them let the Tab key go on from there.
 */
export function focusJumpTarget(
  doc: { getElementById(id: string): unknown },
  href: string | null | undefined,
  options?: { preventScroll?: boolean },
): boolean {
  const target = href?.startsWith("#")
    ? (doc.getElementById(decodeURIComponent(href.slice(1))) as JumpTarget | null)
    : null;
  if (!target) return false;
  if (target.tabIndex < 0 && !target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
  target.focus(options);
  return true;
}
