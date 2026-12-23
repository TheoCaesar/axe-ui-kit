import {
  SKELETON_TEXT_CLASS,
  cx,
  getSkeletonClassName,
  getSkeletonLineWidths,
  getSkeletonStyle,
  type SkeletonOptions,
} from "@nexa-ui/core";
import type { HTMLAttributes, ReactNode, Ref } from "react";

export interface SkeletonProps extends SkeletonOptions, HTMLAttributes<HTMLSpanElement> {
  /** Numbers are pixels; strings are CSS sizes ("50%", "12rem"). */
  width?: number | string;
  height?: number | string;
  /** Text variant: draw a paragraph of this many lines, the last one shorter. */
  lines?: number;
  /** Width of the last line when `lines` > 1. Default "60%". */
  lastLineWidth?: string;
  /**
   * While true (the default) the skeleton is shown. Set it to false when the data
   * has arrived and the children are rendered instead.
   */
  loading?: boolean;
  /** The real content. While loading, the skeleton takes its size and hides it. */
  children?: ReactNode;
  ref?: Ref<HTMLSpanElement>;
}

/**
 * A placeholder in the shape of content that is still loading.
 *
 *   <Skeleton variant="circular" width={40} />
 *   <Skeleton lines={3} />
 *   <Skeleton loading={!user}><h2>{user?.name}</h2></Skeleton>
 */
export function Skeleton({
  variant,
  animation,
  width,
  height,
  lines = 1,
  lastLineWidth,
  loading = true,
  children,
  className,
  style,
  ref,
  ...rest
}: SkeletonProps) {
  if (!loading) return <>{children}</>;

  const options: SkeletonOptions = { variant, animation };
  const hasChildren = children != null && children !== false;
  const sizeStyle = getSkeletonStyle(options, width, height);

  if (lines > 1 && !hasChildren && (variant ?? "text") === "text") {
    return (
      <span
        {...rest}
        ref={ref}
        aria-hidden="true"
        className={cx(SKELETON_TEXT_CLASS, className)}
        style={{ ...sizeStyle, ...style }}
      >
        {getSkeletonLineWidths(lines, lastLineWidth).map((lineWidth, i) => (
          <span key={i} className={getSkeletonClassName(options)} style={{ width: lineWidth }} />
        ))}
      </span>
    );
  }

  return (
    <span
      {...rest}
      ref={ref}
      aria-hidden="true"
      className={cx(getSkeletonClassName(options, hasChildren), className)}
      style={{ ...sizeStyle, ...style }}
    >
      {children}
    </span>
  );
}
