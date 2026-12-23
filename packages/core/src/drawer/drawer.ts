import {
  getDialogClassName,
  getDialogOverlayClassName,
  type DialogOptions,
  type DialogSize,
} from "../dialog/dialog";
import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";
import type { SwipeDirection } from "../utils/swipe";

/**
 * Headless Drawer (a "sheet"): a dialog attached to an edge of the screen.
 *
 * It *is* a dialog: same roles, focus trap, scroll lock, Escape and backdrop
 * rules, title, description, body and footer. So it reuses the dialog's class
 * names and helpers, and only adds the edge, the sizes, the slide animation
 * and swiping it away.
 *
 *   div.nexa-dialog-overlay.nexa-drawer-overlay
 *     div.nexa-dialog.nexa-drawer          the panel
 *       span.nexa-drawer__handle          optional grab handle (decorative)
 *       …                                the dialog's parts
 */

export const DRAWER_PLACEMENTS = ["start", "end", "left", "right", "top", "bottom"] as const;
export const DRAWER_SIZES = ["xs", "sm", "md", "lg", "xl", "full"] as const;

/** "start" and "end" follow the reading direction (start = left in English, right in Arabic). */
export type DrawerPlacement = (typeof DRAWER_PLACEMENTS)[number];
/** Width of side drawers, height of top and bottom ones. */
export type DrawerSize = (typeof DRAWER_SIZES)[number];
export type DrawerSide = "left" | "right" | "top" | "bottom";

export interface DrawerOptions extends Omit<DialogOptions, "size" | "placement" | "scrollBehavior"> {
  placement?: DrawerPlacement;
  size?: DrawerSize;
  /** Swipe the drawer towards its edge to close it (touch and pen; the handle also works with a mouse). */
  swipeToClose?: boolean;
  /** Shows a grab handle. Default: only for bottom drawers that can be swiped. */
  showHandle?: boolean;
}

export const DRAWER_DEFAULTS = {
  placement: "end",
  size: "md",
  swipeToClose: true,
} as const satisfies DrawerOptions;

export const DRAWER_CLASS = "nexa-drawer";
export const DRAWER_OVERLAY_CLASS = "nexa-drawer-overlay";
export const DRAWER_OVERLAY_CLOSING_CLASS = "nexa-drawer-overlay--closing";
export const DRAWER_HANDLE_CLASS = "nexa-drawer__handle";

export function resolveDrawerOptions(options: DrawerOptions = {}) {
  const { placement, size, swipeToClose, showHandle, ...dialog } = options;
  const o = resolveOptions<{ placement: DrawerPlacement; size: DrawerSize; swipeToClose: boolean }>(
    DRAWER_DEFAULTS,
    { placement, size, swipeToClose },
  );
  return { ...dialog, ...o, showHandle: showHandle ?? (o.placement === "bottom" && o.swipeToClose) };
}

/** The physical side, given the reading direction. */
export function getDrawerSide(placement: DrawerPlacement, dir: string = "ltr"): DrawerSide {
  if (placement === "start") return dir === "rtl" ? "right" : "left";
  if (placement === "end") return dir === "rtl" ? "left" : "right";
  return placement;
}

export function getDrawerSwipeDirection(side: DrawerSide): SwipeDirection {
  return ({ left: "left", right: "right", top: "up", bottom: "down" } as const)[side];
}

export function getDrawerOverlayClassName(options: DrawerOptions = {}, dir?: string): string {
  const { modal, placement } = resolveDrawerOptions(options);
  return cx(
    getDialogOverlayClassName({ modal }),
    DRAWER_OVERLAY_CLASS,
    `${DRAWER_OVERLAY_CLASS}--${getDrawerSide(placement, dir)}`,
  );
}

export function getDrawerClassName(options: DrawerOptions = {}, dir?: string): string {
  const { placement, size } = resolveDrawerOptions(options);
  // The dialog's own size class is always "md"; the drawer's CSS sets the real size.
  const dialogSize: DialogSize = "md";
  return cx(
    getDialogClassName({ size: dialogSize }),
    DRAWER_CLASS,
    `${DRAWER_CLASS}--${getDrawerSide(placement, dir)}`,
    `${DRAWER_CLASS}--${size}`,
  );
}

/**
 * May this press start a swipe? The handle always; elsewhere only touch and
 * pen on side drawers. (In a bottom drawer an up/down drag scrolls the
 * content, and a mouse drag selects text.)
 */
export function canStartDrawerSwipe(
  options: DrawerOptions,
  event: { pointerType: string; target: unknown },
  dir?: string,
): boolean {
  const o = resolveDrawerOptions(options);
  if (!o.swipeToClose) return false;
  const target = event.target as { closest?: (selector: string) => unknown } | null;
  if (target?.closest?.(`.${DRAWER_HANDLE_CLASS}`)) return true;
  if (target?.closest?.("input,textarea,select,[contenteditable],[data-no-swipe]")) return false;
  const side = getDrawerSide(o.placement, dir);
  return event.pointerType !== "mouse" && (side === "left" || side === "right");
}
