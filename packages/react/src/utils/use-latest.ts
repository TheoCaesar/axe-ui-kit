import { useLayoutEffect, useRef, type RefObject } from "react";

/**
 * A ref that always holds the newest value, for listeners that are added once
 * but must see the current props.
 */
export function useLatest<T>(value: T): RefObject<T> {
  const ref = useRef(value);
  useLayoutEffect(() => {
    ref.current = value;
  });
  return ref;
}
