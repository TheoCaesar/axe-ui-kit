import { cx } from "@nexa-ui/core";
import { useCallback, type ElementType, type ReactElement, type Ref } from "react";
import { mergeRefs } from "./merge-refs";

export interface SlotProps {
  /** The element that receives the props. */
  children: ReactElement;
  ref?: Ref<HTMLElement>;
  /** Attributes that win over the element's own. For all others the element's own value wins. */
  overrides?: Record<string, unknown>;
  [prop: string]: unknown;
}

/**
 * Renders its child with extra props, keeping the child's own: event handlers
 * run one after the other (the child's first), class names join, styles merge
 * and both refs are filled. This is how a Tooltip or an `asChild` trigger
 * works on an element you wrote, without a wrapper around it.
 */
export function Slot({ children, ref, overrides, ...extra }: SlotProps) {
  const own = children.props as Record<string, unknown> & { ref?: Ref<HTMLElement> };
  const ownRef = own.ref;
  const mergedRef = useCallback(
    (node: HTMLElement | null) => mergeRefs<HTMLElement>(ownRef, ref)(node),
    [ownRef, ref],
  );

  const merged: Record<string, unknown> = { ...extra };
  for (const [key, value] of Object.entries(own)) {
    const added = extra[key];
    if (/^on[A-Z]/.test(key) && typeof value === "function" && typeof added === "function") {
      merged[key] = (...args: unknown[]) => {
        value(...args);
        added(...args);
      };
    } else if (key === "className") {
      merged[key] = cx(added as string, value as string);
    } else if (key === "style") {
      merged[key] = { ...(added as object), ...(value as object) };
    } else if (value !== undefined) {
      merged[key] = value;
    }
  }
  const Element = children.type as ElementType;
  return <Element {...merged} {...overrides} ref={mergedRef} />;
}
