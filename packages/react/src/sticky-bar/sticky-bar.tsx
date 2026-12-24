import {
  STICKY_BAR_CLASS,
  attachStickyBar,
  cx,
  getStickyBarClassName,
  type StickyBarOptions,
} from "@nexa-ui/core";
import { useEffect, useRef, type CSSProperties, type HTMLAttributes, type Ref } from "react";
import { mergeRefs } from "../utils/merge-refs";
import { useLatest } from "../utils/use-latest";

export interface StickyBarProps extends StickyBarOptions, HTMLAttributes<HTMLDivElement> {
  /** Room to the edge in px, for example for a Navbar that sticks there too. */
  offset?: number;
  onStuckChange?: (stuck: boolean) => void;
  ref?: Ref<HTMLDivElement>;
}

/** A bar that stays in view, such as "Save" and "Cancel" below a long form. */
export function StickyBar({
  placement = "bottom",
  align,
  hideOnScroll,
  floating,
  bordered,
  offset,
  onStuckChange,
  className,
  style,
  ref,
  ...rest
}: StickyBarProps) {
  const barRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLSpanElement>(null);
  const latest = useLatest({ options: { placement, hideOnScroll }, onStuckChange });
  useEffect(() => {
    if (!barRef.current || !markRef.current) return;
    return attachStickyBar(barRef.current, markRef.current, {
      doc: document,
      getOptions: () => latest.current.options,
      onStuckChange: (stuck) => latest.current.onStuckChange?.(stuck),
    });
  }, [latest, placement]);
  const mark = <span ref={markRef} className={`${STICKY_BAR_CLASS}__mark`} aria-hidden="true" />;
  const own = offset === undefined ? undefined : { "--nexa-sticky-offset": `${offset}px` };
  return (
    <>
      {placement === "top" && mark}
      <div
        {...rest}
        ref={mergeRefs(barRef, ref)}
        className={cx(
          getStickyBarClassName({ placement, align, hideOnScroll, floating, bordered }),
          className,
        )}
        style={{ ...own, ...style } as CSSProperties}
      />
      {placement === "bottom" && mark}
    </>
  );
}
