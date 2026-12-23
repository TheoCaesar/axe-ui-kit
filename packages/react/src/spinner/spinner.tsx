import {
  SPINNER_DEFAULT_LABEL,
  cx,
  getSpinnerAttributes,
  getSpinnerClassName,
  type SpinnerOptions,
} from "@nexa-ui/core";
import type { HTMLAttributes, Ref } from "react";

export interface SpinnerProps extends SpinnerOptions, Omit<HTMLAttributes<HTMLSpanElement>, "color"> {
  /**
   * Read by screen readers when the spinner appears. Default "Loading".
   * `null` makes it decorative (when something else already says it's busy).
   */
  label?: string | null;
  ref?: Ref<HTMLSpanElement>;
}

/**
 * A turning ring for waits of unknown length.
 *
 *   <Spinner />
 *   <Spinner size="sm" color="current" label={null} />   inside a busy button
 */
export function Spinner({
  size,
  color,
  thickness,
  speed,
  label = SPINNER_DEFAULT_LABEL,
  className,
  ref,
  ...rest
}: SpinnerProps) {
  return (
    <span
      {...rest}
      {...getSpinnerAttributes(label)}
      ref={ref}
      className={cx(getSpinnerClassName({ size, color, thickness, speed }), className)}
    >
      <span className="nexa-spinner__circle" />
      {label && <span className="nexa-spinner__label">{label}</span>}
    </span>
  );
}
