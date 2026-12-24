import {
  RELATIVE_TIME_CLASS,
  cx,
  getExactTime,
  getMachineTime,
  getRelativeTime,
  toTime,
  watchRelativeTime,
  type RelativeTimeOptions,
  type TimeInput,
} from "@nexa-ui/core";
import { useEffect, useState, type Ref, type TimeHTMLAttributes } from "react";

export interface RelativeTimeProps
  extends RelativeTimeOptions, Omit<TimeHTMLAttributes<HTMLTimeElement>, "children"> {
  /** The moment: a Date, a number of ms, or a text such as "2026-08-12T10:00:00Z". */
  value: TimeInput;
  /** Measures from this moment, and then stands still. Default: now. */
  now?: TimeInput;
  ref?: Ref<HTMLTimeElement>;
}

/** "5 minutes ago", which stays right while the page is open. */
export function RelativeTime({
  value,
  now: fixedNow,
  locale,
  format,
  absoluteAfter,
  className,
  ...rest
}: RelativeTimeProps) {
  const [clock, setClock] = useState(() => Date.now());
  const time = toTime(value);
  useEffect(
    () => (fixedNow === undefined ? watchRelativeTime(time, () => setClock(Date.now())) : undefined),
    [time, fixedNow],
  );
  return (
    <time
      dateTime={getMachineTime(value)}
      title={getExactTime(value, locale)}
      {...rest}
      className={cx(RELATIVE_TIME_CLASS, className)}
      // The server can be in another time zone, and a moment earlier.
      suppressHydrationWarning
    >
      {getRelativeTime(value, fixedNow ?? Math.max(clock, 0), { locale, format, absoluteAfter })}
    </time>
  );
}
