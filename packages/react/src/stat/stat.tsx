import {
  STAT_LABELS,
  cx,
  formatStatValue,
  getStatChange,
  getStatClassName,
  getStatGroupClassName,
  type StatGroupOptions,
  type StatLabels,
  type StatNumberFormat,
  type StatOptions,
} from "@nexa-ui/core";
import { useId, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { Skeleton } from "../skeleton/skeleton";
import { PathIcon } from "../utils/icon";

export interface StatProps extends StatOptions, Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** What the number is about. */
  label: ReactNode;
  /** A number, written for the language, or a text of your own such as "3h 20m". */
  value: number | string;
  /** How to write the number, as in `Intl.NumberFormat`: `{ style: "currency", currency: "EUR" }`. */
  format?: StatNumberFormat;
  /** Small text after the value, such as "ms". */
  unit?: ReactNode;
  /** How much it changed, in percent: 12.5 or -3. The sign chooses the arrow. */
  change?: number | null;
  /** How to write the change, when it isn't a percentage. */
  changeFormat?: StatNumberFormat;
  /** Next to the change, such as "since last month". */
  helpText?: ReactNode;
  /** Before the label. */
  icon?: ReactNode;
  /** Below everything: room for a small chart. */
  chart?: ReactNode;
  /** Shows a placeholder in place of the numbers. */
  loading?: boolean;
  /** Language for the numbers, such as "nl-NL". Default: the one of the browser. */
  locale?: string;
  /** Texts for screen readers, for translation. */
  labels?: Partial<StatLabels>;
  ref?: Ref<HTMLDivElement>;
}

/**
 * A number that matters, and how it changed.
 *
 *   <Stat label="Revenue" value={12480} format={{ style: "currency", currency: "EUR" }}
 *     change={12.5} helpText="since last month" />
 *   <Stat label="Response time" value={184} unit="ms" change={-8} goodWhen="down" />
 */
export function Stat({
  size,
  align,
  goodWhen,
  changeVariant,
  label,
  value,
  format,
  unit,
  change,
  changeFormat,
  helpText,
  icon,
  chart,
  loading = false,
  locale,
  labels,
  className,
  ...rest
}: StatProps) {
  const labelId = useId();
  const options: StatOptions = { size, align, goodWhen, changeVariant };
  const info =
    change != null ? getStatChange(change, options, { locale, format: changeFormat, labels }) : null;
  return (
    <div
      role="group"
      aria-labelledby={labelId}
      aria-busy={loading || undefined}
      {...rest}
      className={cx(getStatClassName(options), className)}
    >
      <div className="nexa-stat__header">
        {icon != null && (
          <span className="nexa-stat__icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <span className="nexa-stat__label" id={labelId}>
          {label}
        </span>
      </div>
      <div className="nexa-stat__value">
        {loading ? (
          <>
            <span className="nexa-stat__sr">{labels?.loading ?? STAT_LABELS.loading}</span>
            <Skeleton width="60%" />
          </>
        ) : (
          <>
            {formatStatValue(value, locale, format)}
            {unit != null && (
              <>
                {" "}
                <span className="nexa-stat__unit">{unit}</span>
              </>
            )}
          </>
        )}
      </div>
      {(info || helpText != null) && (
        <div className="nexa-stat__footer">
          {info && !loading && (
            <span className={info.className}>
              <PathIcon d={info.iconPath} />
              <span className="nexa-stat__sr">{info.label} </span>
              {info.text}
            </span>
          )}
          {helpText != null && <span className="nexa-stat__help">{helpText}</span>}
        </div>
      )}
      {chart != null && <div className="nexa-stat__chart">{chart}</div>}
    </div>
  );
}

export interface StatGroupProps extends StatGroupOptions, HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
}

/** Stats side by side, in as many columns as fit. `--nexa-stat-min-width` sets how narrow a column may get. */
export function StatGroup({ variant, className, ...rest }: StatGroupProps) {
  return <div {...rest} className={cx(getStatGroupClassName({ variant }), className)} />;
}
