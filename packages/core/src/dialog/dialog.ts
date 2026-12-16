import { cx } from "../utils/cx";
import { Keys } from "../utils/keys";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Dialog (a "modal"). Follows the APG dialog pattern:
 * https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
 *
 * Anatomy (rendered into document.body by the wrappers):
 *
 *   div.axe-dialog-overlay           fixed, full screen, dims the page; clicking it closes
 *     div.axe-dialog                 role="dialog", aria-modal, the panel
 *       button.axe-dialog__close     optional × in the corner
 *       h2.axe-dialog__title         → aria-labelledby
 *       p.axe-dialog__description    → aria-describedby
 *       div.axe-dialog__body         scrolls when scrollBehavior is "inside"
 *       div.axe-dialog__footer       actions
 *
 * Behaviour the wrappers implement with the helpers below and in utils/:
 * focus moves in on open and back to the trigger on close, Tab is trapped
 * (getFocusTrapTarget), the page can't scroll (lockScroll), Escape and
 * backdrop clicks close, and with nested dialogs only the top one reacts
 * (dialogStack).
 */

export const DIALOG_SIZES = ["sm", "md", "lg", "xl", "full"] as const;
export const DIALOG_PLACEMENTS = ["center", "top"] as const;
export const DIALOG_SCROLL_BEHAVIORS = ["inside", "outside"] as const;

export type DialogSize = (typeof DIALOG_SIZES)[number];
export type DialogPlacement = (typeof DIALOG_PLACEMENTS)[number];
/** "inside": the body scrolls within a fixed-height panel. "outside": the whole overlay scrolls. */
export type DialogScrollBehavior = (typeof DIALOG_SCROLL_BEHAVIORS)[number];
/** "alertdialog" is for confirmations that interrupt the user (e.g. "Delete file?"). */
export type DialogRole = "dialog" | "alertdialog";

export interface DialogOptions {
  size?: DialogSize;
  placement?: DialogPlacement;
  scrollBehavior?: DialogScrollBehavior;
  role?: DialogRole;
  /** Modal dialogs dim and block the page, trap focus and lock scrolling. */
  modal?: boolean;
  closeOnEscape?: boolean;
  closeOnBackdropClick?: boolean;
}

export type ResolvedDialogOptions = Required<DialogOptions>;

export const DIALOG_DEFAULTS: ResolvedDialogOptions = {
  size: "md",
  placement: "center",
  scrollBehavior: "inside",
  role: "dialog",
  modal: true,
  closeOnEscape: true,
  closeOnBackdropClick: true,
};

export const DIALOG_CLASS = "axe-dialog";
export const DIALOG_OVERLAY_CLASS = "axe-dialog-overlay";

export function resolveDialogOptions(options: DialogOptions = {}): ResolvedDialogOptions {
  return resolveOptions(DIALOG_DEFAULTS, options);
}

/** Classes for the overlay (backdrop + positioning + outer scrolling). */
export function getDialogOverlayClassName(options: DialogOptions = {}): string {
  const o = resolveDialogOptions(options);
  return cx(
    DIALOG_OVERLAY_CLASS,
    `${DIALOG_OVERLAY_CLASS}--${o.placement}`,
    `${DIALOG_OVERLAY_CLASS}--scroll-${o.scrollBehavior}`,
    !o.modal && `${DIALOG_OVERLAY_CLASS}--modeless`,
  );
}

/** Classes for the dialog panel. */
export function getDialogClassName(options: DialogOptions = {}): string {
  const o = resolveDialogOptions(options);
  return cx(DIALOG_CLASS, `${DIALOG_CLASS}--${o.size}`);
}

export interface DialogIds {
  content: string;
  title: string;
  description: string;
}

export function getDialogIds(baseId: string): DialogIds {
  return { content: `${baseId}-content`, title: `${baseId}-title`, description: `${baseId}-description` };
}

export interface DialogAttributes {
  id: string;
  role: DialogRole;
  tabIndex: -1;
  "aria-modal"?: "true";
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "data-state": "open";
}

/**
 * Attributes for the panel. `parts` says whether a title / description is
 * rendered, so aria-labelledby never points at a missing element.
 * tabIndex -1 lets the panel itself take focus when it has nothing focusable.
 */
export function getDialogAttributes(
  options: DialogOptions,
  ids: DialogIds,
  parts: { title?: boolean; description?: boolean } = {},
): DialogAttributes {
  const o = resolveDialogOptions(options);
  const attrs: DialogAttributes = { id: ids.content, role: o.role, tabIndex: -1, "data-state": "open" };
  if (o.modal) attrs["aria-modal"] = "true";
  if (parts.title) attrs["aria-labelledby"] = ids.title;
  if (parts.description) attrs["aria-describedby"] = ids.description;
  return attrs;
}

/** Attributes for the button that opens the dialog. */
export function getDialogTriggerAttributes(open: boolean, ids: DialogIds) {
  return {
    "aria-haspopup": "dialog" as const,
    "aria-expanded": open ? ("true" as const) : ("false" as const),
    "aria-controls": open ? ids.content : undefined,
  };
}

/** Escape closes the dialog only if it is the topmost one and allowed to. */
export function shouldCloseOnEscape(key: string, options: DialogOptions, isTopmost: boolean): boolean {
  return key === Keys.Escape && isTopmost && resolveDialogOptions(options).closeOnEscape;
}

/**
 * A backdrop click closes the dialog only when the press *started and ended*
 * on the overlay itself. Otherwise selecting text in the dialog and releasing
 * the mouse outside it would close the dialog.
 */
export function shouldCloseOnBackdrop<T>(
  options: DialogOptions,
  overlay: T,
  pointerDownTarget: unknown,
  clickTarget: unknown,
): boolean {
  const o = resolveDialogOptions(options);
  return o.modal && o.closeOnBackdropClick && pointerDownTarget === overlay && clickTarget === overlay;
}

const stack: string[] = [];

/**
 * The open dialogs, in opening order. Shared by every dialog on the page, so
 * with nested dialogs only the top one handles Escape and traps focus.
 */
export const dialogStack = {
  push(id: string): void {
    const index = stack.indexOf(id);
    if (index !== -1) stack.splice(index, 1);
    stack.push(id);
  },
  remove(id: string): void {
    const index = stack.indexOf(id);
    if (index !== -1) stack.splice(index, 1);
  },
  isTopmost(id: string): boolean {
    return stack[stack.length - 1] === id;
  },
  get size(): number {
    return stack.length;
  },
};
