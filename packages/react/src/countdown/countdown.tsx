import {
  COUNTDOWN_CLASS,
  cx,
  getCountdownClassName,
  getCountdownParts,
  getSecondsLeft,
  runCountdown,
  toTime,
  type CountdownOptions,
  type CountdownUnit,
  type TimeInput,
} from "@nexa-ui/core";
import { useEffect, useState, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { useLatest } from "../utils/use-latest";

export interface CountdownProps extends CountdownOptions, Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** The moment it counts to: a Date, a number of ms, or a text such as "2027-01-01T00:00:00Z". */
  to: TimeInput;
  /** Which units to show. Without days, the hours go past 24. */
  units?: readonly CountdownUnit[];
  /** Such as "nl". Default: the language of the browser. */
  locale?: string;
  /** Shown in place of the zeros when it is over. */
  completed?: ReactNode;
  /** Called at zero, but not for a moment that was over already. */
  onComplete?: () => void;
  ref?: Ref<HTMLDivElement>;
}

/** The time left until a moment. */
export function Countdown({
  to,
  units,
  locale,
  completed,
  onComplete,
  variant,
  size,
  bordered,
  className,
  ...rest
}: CountdownProps) {
  const time = toTime(to);
  const [seconds, setSeconds] = useState(() => getSecondsLeft(time));
  const latest = useLatest(onComplete);
  useEffect(() => runCountdown(time, setSeconds, () => latest.current?.()), [time, latest]);

  const done = seconds === 0 && completed !== undefined;
  return (
    <div
      role="timer"
      {...rest}
      className={cx(getCountdownClassName({ variant, size, bordered }), className)}
      suppressHydrationWarning
    >
      {done
        ? completed
        : getCountdownParts(seconds, units, { locale, variant }).map((part) => (
            <span key={part.unit} className={`${COUNTDOWN_CLASS}__part`}>
              <span className={`${COUNTDOWN_CLASS}__value`} suppressHydrationWarning>
                {part.text}
              </span>
              <span className={`${COUNTDOWN_CLASS}__unit`} suppressHydrationWarning>
                {part.label}
              </span>
            </span>
          ))}
    </div>
  );
}
