import {
  ANIMATED_NUMBER_CLASS,
  VISUALLY_HIDDEN_CLASS,
  countTo,
  cx,
  getNumberFormatter,
  watchVisible,
} from "@nexa-ui/core";
import { useEffect, useRef, type HTMLAttributes, type Ref } from "react";
import { useLatest } from "../utils/use-latest";

export interface AnimatedNumberProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children" | "prefix"> {
  value: number;
  /** Where the first count starts. After that it goes on from the number on screen. */
  from?: number;
  /** In ms. */
  duration?: number;
  /** Such as "nl". Default: the language of the browser. */
  locale?: string;
  /** As in `Intl.NumberFormat`: `{ style: "currency", currency: "EUR" }`. */
  format?: Intl.NumberFormatOptions;
  prefix?: string;
  suffix?: string;
  /** Waits until it is on screen. */
  startWhenVisible?: boolean;
  ref?: Ref<HTMLSpanElement>;
}

/** A number that counts up, or down, to its value. */
export function AnimatedNumber({
  value,
  from = 0,
  duration,
  locale,
  format,
  prefix = "",
  suffix = "",
  startWhenVisible = true,
  className,
  ...rest
}: AnimatedNumberProps) {
  const textRef = useRef<HTMLSpanElement>(null);
  const current = useRef(from);
  const toText = (n: number) => `${prefix}${getNumberFormatter(value, locale, format)(n)}${suffix}`;
  const latest = useLatest(toText);

  useEffect(() => {
    const element = textRef.current;
    if (!element) return;
    // Straight into the element: 60 times a second is too much for React.
    const onStep = (n: number) => {
      current.current = n;
      element.textContent = latest.current(n);
    };
    let stopCount = () => {};
    const start = () => {
      stopCount = countTo({ from: current.current, to: value, duration, onStep });
    };
    if (!startWhenVisible) {
      start();
      return () => stopCount();
    }
    onStep(current.current);
    const stopWatch = watchVisible(element, { onVisible: start });
    return () => {
      stopWatch();
      stopCount();
    };
  }, [value, duration, startWhenVisible, latest]);

  const final = toText(value);
  return (
    <span {...rest} className={cx(ANIMATED_NUMBER_CLASS, className)}>
      {/* The key makes a new element when the text is written another way, because the effect has changed it. */}
      <span key={final} ref={textRef} aria-hidden="true">
        {final}
      </span>
      <span className={VISUALLY_HIDDEN_CLASS}>{final}</span>
    </span>
  );
}
