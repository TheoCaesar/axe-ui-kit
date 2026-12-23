import { positionFloating, type FloatingOptions, type FloatingReference } from "@nexa-ui/core";
import { useLayoutEffect, type RefObject } from "react";

export interface UseFloatingConfig extends FloatingOptions {
  /** The element or point to sit next to. */
  getReference: () => FloatingReference | null | undefined;
  floatingRef: RefObject<HTMLElement | null>;
  arrowRef?: RefObject<HTMLElement | null>;
  /** Off while the floating element is not rendered. */
  enabled?: boolean;
  /** Change this to measure again, e.g. when the reference point moved. */
  revision?: unknown;
  mirrorInRtl?: boolean;
  /** Called once after the first positioning. Keep it stable (`useCallback`): a new function positions again. */
  onFirstPosition?: () => void;
}

/** Keeps a floating element next to its reference while it is on screen. */
export function useFloating({
  getReference,
  floatingRef,
  arrowRef,
  enabled = true,
  revision,
  mirrorInRtl,
  onFirstPosition,
  placement,
  offset,
  crossOffset,
  flip,
  shift,
  collisionPadding,
  strategy,
}: UseFloatingConfig): void {
  useLayoutEffect(() => {
    const reference = getReference();
    const floating = floatingRef.current;
    if (!enabled || !reference || !floating) return;
    return positionFloating({
      reference,
      floating,
      arrow: arrowRef?.current,
      mirrorInRtl,
      onFirstPosition,
      options: { placement, offset, crossOffset, flip, shift, collisionPadding, strategy },
    });
  }, [
    getReference,
    floatingRef,
    arrowRef,
    enabled,
    revision,
    mirrorInRtl,
    onFirstPosition,
    placement,
    offset,
    crossOffset,
    flip,
    shift,
    collisionPadding,
    strategy,
  ]);
}
