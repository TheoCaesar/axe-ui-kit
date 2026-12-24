import { attachMenu, type MenuElement, type MenuInitialFocus } from "../menu/menu";
import { cx } from "../utils/cx";
import type { EventSource } from "../utils/events";
import { openLayer, type LayerElement } from "../utils/layer";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless FloatingActionButton: the main action of a screen, always in reach.
 * With `actions` it opens more of them ("speed dial").
 *
 *   div.nexa-fab
 *     button.nexa-fab__button            aria-label, or the text when `extended`
 *     div.nexa-fab__actions[role=menu]   only while open
 *       button.nexa-fab__action[role=menuitem]
 *         span.nexa-fab__action-label
 *         span.nexa-fab__action-icon
 *
 * Keyboard: as in Menu. Up and Down move, Escape closes.
 */

export const FAB_COLORS = ["primary", "accent", "neutral", "surface"] as const;
export const FAB_SIZES = ["sm", "md", "lg"] as const;
export const FAB_PLACEMENTS = [
  "bottom-end",
  "bottom-start",
  "bottom-center",
  "top-end",
  "top-start",
] as const;
export const FAB_POSITIONS = ["fixed", "absolute", "static"] as const;
export type FabColor = (typeof FAB_COLORS)[number];
export type FabSize = (typeof FAB_SIZES)[number];
export type FabPlacement = (typeof FAB_PLACEMENTS)[number];
/** "fixed": a corner of the window. "absolute": of the nearest box with `position: relative`. "static": where you put it. */
export type FabPosition = (typeof FAB_POSITIONS)[number];

export interface FloatingActionButtonOptions {
  color?: FabColor;
  size?: FabSize;
  placement?: FabPlacement;
  position?: FabPosition;
  /** Shows the label next to the icon. */
  extended?: boolean;
}
export const FAB_DEFAULTS: Required<FloatingActionButtonOptions> = {
  color: "primary",
  size: "md",
  placement: "bottom-end",
  position: "fixed",
  extended: false,
};
export const FAB_CLASS = "nexa-fab";
export const FAB_ICON_PATH = "M12 5v14M5 12h14";

export function getFabClassName(options: FloatingActionButtonOptions = {}): string {
  const o = resolveOptions(FAB_DEFAULTS, options);
  return cx(
    FAB_CLASS,
    `${FAB_CLASS}--${o.color}`,
    `${FAB_CLASS}--${o.size}`,
    `${FAB_CLASS}--${o.position}`,
    `${FAB_CLASS}--${o.placement}`,
    o.extended && `${FAB_CLASS}--extended`,
  );
}

export interface AttachFabActionsOptions {
  id: string;
  doc: EventSource;
  /** The button: a press on it is not a press outside. */
  trigger: LayerElement & { focus(): void };
  initialFocus: MenuInitialFocus;
  onClose: () => void;
}

/** Keyboard, Escape and presses outside for the open actions. Returns the cleanup. */
export function attachFabActions(menu: MenuElement, options: AttachFabActionsOptions): () => void {
  const { id, doc, trigger, initialFocus, onClose } = options;
  const close = () => {
    onClose();
    trigger.focus();
  };
  const closeLayer = openLayer(doc, {
    id,
    element: menu,
    getInsideElements: () => [trigger],
    onEscape: close,
    onOutsidePress: onClose,
  });
  const detach = attachMenu(menu, { initialFocus, onClose: close, onTab: close, onSubmenuChange: () => {} });
  return () => {
    detach();
    closeLayer();
  };
}
