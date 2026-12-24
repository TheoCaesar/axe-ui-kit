import { nextFrame, prefersReducedMotion } from "../utils/motion";

/**
 * Headless AnimatedNumber: a number that counts up (or down) to its value.
 *
 *   span.nexa-number
 *     span[aria-hidden]             the moving number
 *     span.nexa-visually-hidden     the real one, for screen readers
 */

export const ANIMATED_NUMBER_CLASS = "nexa-number";
export const ANIMATED_NUMBER_DURATION = 1200;

/** Writes numbers in the user's language. Without a format it keeps the decimals of `value`. */
export function getNumberFormatter(
  value: number,
  locale?: string,
  format?: Intl.NumberFormatOptions,
): (value: number) => string {
  const digits = Math.min(20, /\.(\d+)$/.exec(String(value))?.[1]?.length ?? 0);
  const formatter = new Intl.NumberFormat(
    locale,
    format ?? { minimumFractionDigits: digits, maximumFractionDigits: digits },
  );
  return (n) => formatter.format(n);
}

export interface CountToOptions {
  from: number;
  to: number;
  duration?: number;
  /** Called with every step. The last one is exactly `to`. */
  onStep: (value: number) => void;
}

/** Counts from one number to another: fast at first, slower at the end. Returns the stop function. */
export function countTo({
  from,
  to,
  duration = ANIMATED_NUMBER_DURATION,
  onStep,
}: CountToOptions): () => void {
  if (duration <= 0 || from === to || prefersReducedMotion()) {
    onStep(to);
    return () => {};
  }
  let cancel = () => {};
  const start = Date.now();
  const step = () => {
    const progress = Math.min(1, (Date.now() - start) / duration);
    onStep(progress === 1 ? to : from + (to - from) * (1 - (1 - progress) ** 3));
    if (progress < 1) cancel = nextFrame(step);
  };
  onStep(from);
  cancel = nextFrame(step);
  return () => cancel();
}
