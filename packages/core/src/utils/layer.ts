import type { EventSource } from "./events";
import { Keys } from "./keys";

/**
 * Layers: everything that opens on top of the page (dialogs, drawers,
 * popovers, menus). They share one stack in opening order, so they can be
 * nested in any combination and still behave:
 *
 *   - Escape closes only the top layer.
 *   - A press outside closes a layer, unless it lands in a layer above it
 *     (a menu opened from a popover does not close the popover).
 *   - A dialog stops trapping focus while a popover or menu is open above it.
 */

/** Marks elements that belong to no layer, e.g. toasts: using them never closes or traps anything. */
export const LAYER_EXEMPT_ATTRIBUTE = "data-nexa-layer-exempt";

/** Anything that can tell whether a node is inside it (a real HTMLElement fits). */
export interface LayerElement {
  contains(node: never): boolean;
}

const stack: Array<{ id: string; element?: LayerElement | null }> = [];

const contains = (element: LayerElement | null | undefined, node: unknown) =>
  element?.contains(node as never) === true;

export const layerStack = {
  push(id: string, element?: LayerElement | null): void {
    layerStack.remove(id);
    stack.push({ id, element });
  },
  remove(id: string): void {
    const index = stack.findIndex((layer) => layer.id === id);
    if (index !== -1) stack.splice(index, 1);
  },
  isTopmost(id: string): boolean {
    return stack[stack.length - 1]?.id === id;
  },
  /** Is `node` inside a layer that was opened after this one? */
  isInLayerAbove(id: string, node: unknown): boolean {
    const index = stack.findIndex((layer) => layer.id === id);
    return stack.slice(index + 1).some((layer) => contains(layer.element, node));
  },
  get size(): number {
    return stack.length;
  },
};

/** True for a node inside an element marked with LAYER_EXEMPT_ATTRIBUTE. */
export function isLayerExempt(node: unknown): boolean {
  const element = node as { closest?: (selector: string) => unknown } | null;
  return typeof element?.closest === "function" && element.closest(`[${LAYER_EXEMPT_ATTRIBUTE}]`) != null;
}

const dismissPresses = new WeakSet<object>();

/**
 * Did this pointer press already close a popover or menu? A dialog asks this
 * so that one click on its backdrop closes the open menu, not the dialog too.
 */
export function isLayerDismissPress(event: object): boolean {
  return dismissPresses.has(event);
}

export interface LayerEvent {
  readonly target: unknown;
  readonly defaultPrevented: boolean;
  preventDefault(): void;
}

export interface OpenLayerOptions {
  id: string;
  element: LayerElement;
  /** Elements that don't count as "outside", usually the trigger (it toggles by itself). */
  getInsideElements?: () => ReadonlyArray<LayerElement | null | undefined>;
  onEscape?: () => void;
  onOutsidePress?: () => void;
}

/** Registers an open popover or menu and listens for Escape and outside presses. Returns the teardown. */
export function openLayer(doc: EventSource, options: OpenLayerOptions): () => void {
  const { id, element, getInsideElements, onEscape, onOutsidePress } = options;

  const onKeyDown = (event: LayerEvent & { key: string }) => {
    if (event.key !== Keys.Escape || event.defaultPrevented) return;
    if (!onEscape || !layerStack.isTopmost(id)) return;
    event.preventDefault();
    onEscape();
  };
  const onPointerDown = (event: LayerEvent) => {
    const { target } = event;
    if (!onOutsidePress || contains(element, target) || isLayerExempt(target)) return;
    if (getInsideElements?.().some((inside) => contains(inside, target))) return;
    if (layerStack.isInLayerAbove(id, target)) return;
    dismissPresses.add(event);
    onOutsidePress();
  };

  layerStack.push(id, element);
  doc.addEventListener("keydown", onKeyDown);
  // Capture phase: runs even if the page stops the event from bubbling.
  doc.addEventListener("pointerdown", onPointerDown, true);
  return () => {
    layerStack.remove(id);
    doc.removeEventListener("keydown", onKeyDown);
    doc.removeEventListener("pointerdown", onPointerDown, true);
  };
}
