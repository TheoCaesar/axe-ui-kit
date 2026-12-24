import type { RefObject } from "react";

/** An element, or a ref to one. */
export type ElementSource = HTMLElement | null | RefObject<HTMLElement | null>;

/** Use it in an effect, because a ref is still empty while rendering. */
export function getElement(source: ElementSource | undefined): HTMLElement | null {
  return source && "current" in source ? source.current : (source ?? null);
}
