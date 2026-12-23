import {
  CIRCULAR_PROGRESS_THICKNESS,
  cx,
  formatProgressPercent,
  getCircularProgressClassName,
  getCircularProgressDashOffset,
  getCircularProgressGeometry,
  getLinearProgressTransform,
  getProgressAttributes,
  getProgressClassName,
  getProgressPercent,
  isProgressIndeterminate,
  resolveProgressOptions,
  type ProgressOptions,
} from "@nexa-ui/core";
import { useId, type HTMLAttributes, type ReactNode, type Ref } from "react";

interface SharedProgressProps
  extends
    Omit<ProgressOptions, "striped" | "animated" | "buffer">,
    Omit<HTMLAttributes<HTMLDivElement>, "color"> {
  /** Shows the value ("40%") next to or inside the bar. */
  showValue?: boolean;
  /**
   * Turns the percentage into display and spoken text, e.g.
   * `(percent, value) => \`${value} of 12 files\``. Default: "40%".
   */
  formatValue?: (percent: number, value: number) => string;
  ref?: Ref<HTMLDivElement>;
}

export interface ProgressProps
  extends SharedProgressProps, Pick<ProgressOptions, "striped" | "animated" | "buffer"> {
  /** Visible label above the bar; also its accessible name. Without it, pass `aria-label`. */
  label?: ReactNode;
}

/**
 * A horizontal bar. Leave out `value` for "working on it, no idea how long".
 *
 *   <Progress label="Uploading" value={40} showValue />
 *   <Progress aria-label="Loading" />
 */
export function Progress({
  value,
  min,
  max,
  size,
  color,
  striped,
  animated,
  buffer,
  label,
  showValue,
  formatValue,
  "aria-label": ariaLabel,
  className,
  ref,
  ...rest
}: ProgressProps) {
  const options: ProgressOptions = { value, min, max, size, color, striped, animated, buffer };
  const o = resolveProgressOptions(options);
  const labelId = useId();
  const indeterminate = isProgressIndeterminate(o.value);
  const percent = getProgressPercent(o.value, o.min, o.max);
  const valueText = indeterminate
    ? null
    : (formatValue?.(percent, o.value as number) ?? formatProgressPercent(percent));
  const bufferPercent = o.buffer == null ? null : getProgressPercent(o.buffer, o.min, o.max);

  return (
    <div {...rest} ref={ref} className={cx(getProgressClassName(options), className)}>
      {(label != null || (showValue && valueText != null)) && (
        <div className="nexa-progress__header">
          {label != null && (
            <span className="nexa-progress__label" id={labelId}>
              {label}
            </span>
          )}
          {showValue && valueText != null && (
            <span className="nexa-progress__value" aria-hidden="true">
              {valueText}
            </span>
          )}
        </div>
      )}
      <div
        className="nexa-progress__track"
        {...getProgressAttributes(options, valueText, label != null ? labelId : null)}
        aria-label={label == null ? ariaLabel : undefined}
      >
        {bufferPercent != null && !indeterminate && (
          <div
            className="nexa-progress__buffer"
            style={{ transform: getLinearProgressTransform(bufferPercent) }}
          />
        )}
        <div
          className="nexa-progress__bar"
          style={indeterminate ? undefined : { transform: getLinearProgressTransform(percent) }}
        />
      </div>
    </div>
  );
}

/**
 * A ring. Leave out `value` for a spinning, indeterminate one.
 *
 *   <CircularProgress value={72} showValue aria-label="Storage used" />
 */
export function CircularProgress({
  value,
  min,
  max,
  size,
  color,
  showValue,
  formatValue,
  className,
  ref,
  ...rest
}: SharedProgressProps) {
  const options: ProgressOptions = { value, min, max, size, color };
  const o = resolveProgressOptions(options);
  const indeterminate = isProgressIndeterminate(o.value);
  const percent = getProgressPercent(o.value, o.min, o.max);
  const valueText = indeterminate
    ? null
    : (formatValue?.(percent, o.value as number) ?? formatProgressPercent(percent));
  const g = getCircularProgressGeometry(CIRCULAR_PROGRESS_THICKNESS[o.size]);

  return (
    <div
      {...rest}
      {...getProgressAttributes(options, valueText)}
      ref={ref}
      className={cx(getCircularProgressClassName(options), className)}
    >
      <svg viewBox={g.viewBox} aria-hidden="true">
        <circle
          className="nexa-progress-circle__track"
          cx={g.center}
          cy={g.center}
          r={g.radius}
          strokeWidth={g.strokeWidth}
        />
        <circle
          className="nexa-progress-circle__bar"
          cx={g.center}
          cy={g.center}
          r={g.radius}
          strokeWidth={g.strokeWidth}
          strokeDasharray={indeterminate ? undefined : g.circumference}
          strokeDashoffset={
            indeterminate ? undefined : getCircularProgressDashOffset(percent, g.circumference)
          }
        />
      </svg>
      {showValue && valueText != null && (
        <span className="nexa-progress-circle__value" aria-hidden="true">
          {valueText}
        </span>
      )}
    </div>
  );
}
