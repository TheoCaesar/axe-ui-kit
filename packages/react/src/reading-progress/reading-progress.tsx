import {
  READING_PROGRESS_CLASS,
  READING_PROGRESS_LABEL,
  attachReadingProgress,
  createScroller,
  cx,
  getReadingProgressClassName,
  type ReadingProgressOptions,
} from "@nexa-ui/core";
import { useEffect, useRef, type HTMLAttributes, type Ref } from "react";
import { getElement, type ElementSource } from "../utils/element-source";
import { mergeRefs } from "../utils/merge-refs";

export interface ReadingProgressProps
  extends ReadingProgressOptions, Omit<HTMLAttributes<HTMLDivElement>, "color" | "children"> {
  /** The box that scrolls, or a ref to it. Default: the page. */
  container?: ElementSource;
  /** Only this part of the page counts, for example without the comments below it. */
  article?: ElementSource;
  label?: string;
  ref?: Ref<HTMLDivElement>;
}

/** A thin line that fills while you read. */
export function ReadingProgress({
  color,
  size,
  position,
  container,
  article,
  label = READING_PROGRESS_LABEL,
  className,
  ref,
  ...rest
}: ReadingProgressProps) {
  const barRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!barRef.current) return;
    return attachReadingProgress(
      barRef.current,
      createScroller(document, getElement(container)),
      getElement(article),
    );
  }, [container, article]);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      {...rest}
      ref={mergeRefs(barRef, ref)}
      className={cx(getReadingProgressClassName({ color, size, position }), className)}
    >
      <div className={`${READING_PROGRESS_CLASS}__bar`} />
    </div>
  );
}
