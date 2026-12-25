import {
  SPARKLINE_VIEW_BOX,
  VISUALLY_HIDDEN_CLASS,
  cx,
  getSparkline,
  getSparklineText,
  type SparklineOptions,
} from "@nexa-ui/core";
import type { CSSProperties, HTMLAttributes, Ref } from "react";

export interface SparklineProps
  extends SparklineOptions, Omit<HTMLAttributes<HTMLSpanElement>, "color" | "children"> {
  /** The values, oldest first. */
  data: readonly number[];
  /** What it is, such as "Balance this month". Read with a summary. Without it, screen readers skip the line. */
  label?: string;
  /** How values are read. */
  format?: (value: number) => string;
  /** The summary, for translation. */
  describe?: (first: string, last: string, low: string, high: string) => string;
  ref?: Ref<HTMLSpanElement>;
}

/**
 * A small line without axes, for in a table or next to a number.
 *
 *   <Sparkline data={[4, 6, 5, 9]} label="Balance this month" />
 */
export function Sparkline({
  data,
  label,
  format,
  describe,
  variant,
  color,
  goodWhen,
  dot,
  baseline,
  className,
  style,
  ...rest
}: SparklineProps) {
  const view = getSparkline(data, { variant, color, goodWhen, dot, baseline });
  return (
    <span
      {...rest}
      className={cx(view.className, className)}
      style={{ "--nexa-sparkline-color": view.color, ...style } as CSSProperties}
    >
      <svg viewBox={SPARKLINE_VIEW_BOX} preserveAspectRatio="none" aria-hidden="true">
        {view.area && <path className="nexa-sparkline__area" d={view.area} />}
        {view.bars.map((bar, i) => (
          <rect
            key={i}
            className={cx("nexa-sparkline__bar", bar.negative && "nexa-sparkline__bar--negative")}
            x={bar.x}
            y={bar.y}
            width={bar.width}
            height={bar.height}
          />
        ))}
        {view.baseline && <path className="nexa-sparkline__baseline" d={view.baseline} />}
        {view.line && <path className="nexa-sparkline__line" d={view.line} />}
        {view.dot && <path className="nexa-sparkline__dot" d={view.dot} />}
      </svg>
      {label && (
        <span className={VISUALLY_HIDDEN_CLASS}>
          {label}: {getSparklineText(data, format, describe)}
        </span>
      )}
    </span>
  );
}
