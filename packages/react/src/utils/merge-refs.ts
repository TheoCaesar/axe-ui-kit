import type { Ref, RefCallback } from "react";

/**
 * Combines several refs into one callback ref, so a component can keep its own
 * ref to an element and still forward the user's `ref` prop to it.
 */
export function mergeRefs<T>(...refs: Array<Ref<T> | undefined>): RefCallback<T> {
  return (node) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    }
  };
}
