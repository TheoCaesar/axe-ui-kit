import {
  SCROLL_AREA_CLASS,
  attachScrollArea,
  cx,
  getScrollAreaClassName,
  type ScrollAreaOptions,
} from "@nexa-ui/core";
import { useLayoutEffect, useRef, type CSSProperties, type HTMLAttributes, type Ref } from "react";
import { mergeRefs } from "../utils/merge-refs";

export interface ScrollAreaProps extends ScrollAreaOptions, HTMLAttributes<HTMLDivElement> {
  /** It scrolls when it gets higher than this: 240 (px) or "50vh". */
  maxHeight?: number | string;
  /** The name of the box for screen readers. */
  label?: string;
  /** The element that scrolls. */
  viewportRef?: Ref<HTMLDivElement>;
  ref?: Ref<HTMLDivElement>;
}

/** A box that scrolls and shows on which side there is more. */
export function ScrollArea({
  orientation,
  hint,
  bordered,
  hideScrollbar,
  maxHeight,
  label,
  viewportRef,
  className,
  style,
  children,
  ref,
  ...rest
}: ScrollAreaProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const ownViewport = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (rootRef.current && ownViewport.current) return attachScrollArea(rootRef.current, ownViewport.current);
  }, []);
  const height = typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight;
  return (
    <div
      {...rest}
      ref={mergeRefs(rootRef, ref)}
      className={cx(getScrollAreaClassName({ orientation, hint, bordered, hideScrollbar }), className)}
      style={{ "--nexa-scroll-height": height, ...style } as CSSProperties}
    >
      <div
        ref={mergeRefs(ownViewport, viewportRef)}
        className={`${SCROLL_AREA_CLASS}__viewport`}
        role={label ? "region" : undefined}
        aria-label={label}
      >
        {children}
      </div>
      <span className={`${SCROLL_AREA_CLASS}__hint`} aria-hidden="true" />
    </div>
  );
}
