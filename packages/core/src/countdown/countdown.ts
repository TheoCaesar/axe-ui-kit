import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";
import { delay } from "../utils/timer";
import { toTime, type TimeInput } from "../relative-time/relative-time";

/**
 * Headless Countdown: the time left until a moment.
 *
 *   div.nexa-countdown[role=timer]
 *     span.nexa-countdown__part         one for each unit
 *       span.nexa-countdown__value
 *       span.nexa-countdown__unit
 *
 * A timer is not read aloud every second; screen readers read it when asked.
 */

export const COUNTDOWN_UNITS = ["day", "hour", "minute", "second"] as const;
export const COUNTDOWN_VARIANTS = ["boxes", "text"] as const;
export const COUNTDOWN_SIZES = ["sm", "md", "lg"] as const;
export type CountdownUnit = (typeof COUNTDOWN_UNITS)[number];
export type CountdownVariant = (typeof COUNTDOWN_VARIANTS)[number];
export type CountdownSize = (typeof COUNTDOWN_SIZES)[number];

export interface CountdownOptions {
  variant?: CountdownVariant;
  size?: CountdownSize;
  /** A thin line around the boxes. */
  bordered?: boolean;
}
export const COUNTDOWN_DEFAULTS: Required<CountdownOptions> = {
  variant: "boxes",
  size: "md",
  bordered: false,
};
export const COUNTDOWN_CLASS = "nexa-countdown";

export function getCountdownClassName(options: CountdownOptions = {}): string {
  const o = resolveOptions(COUNTDOWN_DEFAULTS, options);
  return cx(
    COUNTDOWN_CLASS,
    `${COUNTDOWN_CLASS}--${o.variant}`,
    `${COUNTDOWN_CLASS}--${o.size}`,
    o.bordered && `${COUNTDOWN_CLASS}--bordered`,
  );
}

const SECONDS: Record<CountdownUnit, number> = { day: 86400, hour: 3600, minute: 60, second: 1 };

export interface CountdownPart {
  unit: CountdownUnit;
  value: number;
  /** The number as shown: "05". */
  text: string;
  /** The word for it: "minutes", or "m" in the text variant. */
  label: string;
}

/** Whole seconds until `to`. Never below 0. */
export function getSecondsLeft(to: TimeInput, now: TimeInput = Date.now()): number {
  const left = Math.ceil((toTime(to) - toTime(now)) / 1000);
  return left > 0 ? left : 0;
}

/** Splits the seconds over the units. Without days, the hours go past 24. */
export function getCountdownParts(
  seconds: number,
  units: readonly CountdownUnit[] = COUNTDOWN_UNITS,
  options: { locale?: string; variant?: CountdownVariant } = {},
): CountdownPart[] {
  const { locale, variant = "boxes" } = options;
  let left = seconds;
  return COUNTDOWN_UNITS.filter((unit) => units.includes(unit)).map((unit, i) => {
    const value = Math.floor(left / SECONDS[unit]);
    left -= value * SECONDS[unit];
    const parts = new Intl.NumberFormat(locale, {
      style: "unit",
      unit,
      unitDisplay: variant === "text" ? "narrow" : "long",
    }).formatToParts(value);
    const number = new Intl.NumberFormat(locale, {
      minimumIntegerDigits: i === 0 && variant === "text" ? 1 : 2,
      useGrouping: false,
    });
    return {
      unit,
      value,
      text: number.format(value),
      label: parts.find((part) => part.type === "unit")?.value ?? unit,
    };
  });
}

/** Calls back every second with the seconds left, and once at the end. Returns the cleanup. */
export function runCountdown(
  to: TimeInput,
  onTick: (seconds: number) => void,
  onComplete?: () => void,
): () => void {
  let cancel = () => {};
  let ran = false;
  const tick = () => {
    const seconds = getSecondsLeft(to);
    onTick(seconds);
    if (seconds === 0) {
      // Not for a moment that was already over when the page opened.
      if (ran) onComplete?.();
      return;
    }
    ran = true;
    // To the next whole second, so that it never skips one.
    cancel = delay(tick, (toTime(to) - Date.now()) % 1000 || 1000);
  };
  tick();
  return () => cancel();
}
