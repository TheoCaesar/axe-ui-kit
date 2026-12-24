import {
  SCROLL_TO_TOP_ICON_PATH,
  SCROLL_TO_TOP_LABEL,
  attachScrollToTop,
  createScroller,
  cx,
  getScrollToTopClassName,
  goToTop,
  type ScrollToTopOptions,
  type Scroller,
} from "@nexa-ui/core";
import { useEffect, useRef, type ButtonHTMLAttributes, type Ref } from "react";
import { getElement, type ElementSource } from "../utils/element-source";
import { PathIcon } from "../utils/icon";
import { mergeRefs } from "../utils/merge-refs";

export interface ScrollToTopProps
  extends Omit<ScrollToTopOptions, "contained">, ButtonHTMLAttributes<HTMLButtonElement> {
  /** Shows up after this many px. */
  threshold?: number;
  /** The box that scrolls, or a ref to it. Default: the page. */
  container?: ElementSource;
  label?: string;
  ref?: Ref<HTMLButtonElement>;
}

/** A round button in the corner that brings you back to the top. */
export function ScrollToTop({
  threshold,
  container,
  label = SCROLL_TO_TOP_LABEL,
  placement,
  size,
  variant,
  showProgress = false,
  className,
  onClick,
  children,
  ref,
  ...rest
}: ScrollToTopProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const scroller = useRef<Scroller>(null);
  useEffect(() => {
    if (!buttonRef.current) return;
    scroller.current = createScroller(document, getElement(container));
    return attachScrollToTop(buttonRef.current, scroller.current, threshold);
  }, [container, threshold]);
  return (
    <button
      type="button"
      aria-label={label}
      {...rest}
      ref={mergeRefs(buttonRef, ref)}
      className={cx(
        getScrollToTopClassName({ placement, size, variant, showProgress, contained: Boolean(container) }),
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && scroller.current)
          goToTop(scroller.current, getElement(container) ?? document.body);
      }}
    >
      {showProgress && (
        <svg className="nexa-scroll-top__ring" viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="18.5" pathLength="1" />
          <circle cx="20" cy="20" r="18.5" pathLength="1" />
        </svg>
      )}
      {children ?? <PathIcon d={SCROLL_TO_TOP_ICON_PATH} />}
    </button>
  );
}
