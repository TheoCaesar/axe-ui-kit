import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Stepper: progress through a process with several steps.
 *
 * Anatomy:
 *
 *   div.nexa-stepper                          root, modifier classes
 *     ol.nexa-stepper__list                   an ordered list: "list with 3 items"
 *       li.nexa-stepper__step                 --complete / --current / --upcoming, --error, --loading
 *         button|div.nexa-stepper__header     aria-current="step" on the current one
 *           span.nexa-stepper__indicator      number, check mark, icon or "!"
 *           span.nexa-stepper__text           label, description, "Optional"
 *         span.nexa-stepper__separator        the line to the next step
 *         div.nexa-stepper__inline            optional content under a step (vertical steppers)
 *     div.nexa-stepper__panel                 the content of one step, below the list
 *
 * The value is the index of the current step, from 0. When it equals the
 * number of steps, everything is done.
 */

export const STEPPER_ORIENTATIONS = ["horizontal", "vertical"] as const;
export const STEPPER_VARIANTS = ["solid", "outline", "dot"] as const;
export const STEPPER_SIZES = ["sm", "md", "lg"] as const;
export const STEPPER_LABEL_POSITIONS = ["end", "bottom"] as const;

export type StepperOrientation = (typeof STEPPER_ORIENTATIONS)[number];
export type StepperVariant = (typeof STEPPER_VARIANTS)[number];
export type StepperSize = (typeof STEPPER_SIZES)[number];
export type StepperLabelPosition = (typeof STEPPER_LABEL_POSITIONS)[number];

export interface StepperOptions {
  orientation?: StepperOrientation;
  variant?: StepperVariant;
  size?: StepperSize;
  /** Text next to the circle or under it (horizontal only). */
  labelPosition?: StepperLabelPosition;
  /** Steps can be clicked. */
  clickable?: boolean;
  /** With `clickable`: only go back; new steps open through the Next button. */
  linear?: boolean;
}

export type ResolvedStepperOptions = Required<StepperOptions>;

export const STEPPER_DEFAULTS: ResolvedStepperOptions = {
  orientation: "horizontal",
  variant: "solid",
  size: "md",
  labelPosition: "end",
  clickable: false,
  linear: true,
};

/** Texts for screen readers and the "Optional" hint, so they can be translated. */
export interface StepperLabels {
  complete: string;
  error: string;
  loading: string;
  optional: string;
}

export const STEPPER_LABELS: StepperLabels = {
  complete: "Completed",
  error: "Error",
  loading: "In progress",
  optional: "Optional",
};

export const STEPPER_CLASS = "nexa-stepper";
/** SVG path data (24×24, 2px stroke). */
export const STEPPER_CHECK_ICON_PATH = "M20 6 9 17l-5-5";
export const STEPPER_ERROR_ICON_PATH = "M12 6v7m0 4.5v.01";

export function resolveStepperOptions(options: StepperOptions = {}): ResolvedStepperOptions {
  return resolveOptions(STEPPER_DEFAULTS, options);
}

export function getStepperClassName(options: StepperOptions = {}): string {
  const o = resolveStepperOptions(options);
  return cx(
    STEPPER_CLASS,
    `${STEPPER_CLASS}--${o.orientation}`,
    `${STEPPER_CLASS}--${o.variant}`,
    `${STEPPER_CLASS}--${o.size}`,
    o.orientation === "horizontal" && o.labelPosition === "bottom" && `${STEPPER_CLASS}--label-bottom`,
  );
}

export type StepStatus = "complete" | "current" | "upcoming";

export interface StepOptions {
  /** Overrides "every step before the current one is complete". */
  completed?: boolean;
  /** Something is wrong in this step. */
  error?: boolean;
  /** This step is being worked on; shows a spinner. */
  loading?: boolean;
  disabled?: boolean;
}

/** The current step stays "current", also when it is marked as completed. */
export function getStepStatus(index: number, value: number, completed?: boolean): StepStatus {
  if (index === value) return "current";
  return (completed ?? index < value) ? "complete" : "upcoming";
}

/** What the circle shows. */
export type StepIndicator = "error" | "loading" | "check" | "number";

export function getStepIndicator(status: StepStatus, step: StepOptions = {}): StepIndicator {
  if (step.error) return "error";
  if (step.loading) return "loading";
  return status === "complete" || step.completed ? "check" : "number";
}

/** Hidden text after a step's label. "Current" is told by aria-current already. */
export function getStepStatusText(indicator: StepIndicator, labels: StepperLabels): string | null {
  return indicator === "number" ? null : labels[indicator === "check" ? "complete" : indicator];
}

/** Can the user go to this step by clicking it? */
export function isStepClickable(
  index: number,
  value: number,
  options: StepperOptions = {},
  step: StepOptions = {},
): boolean {
  const o = resolveStepperOptions(options);
  if (!o.clickable || step.disabled) return false;
  return !o.linear || index <= value || step.completed === true;
}

export function getStepClassName(status: StepStatus, step: StepOptions = {}): string {
  const base = `${STEPPER_CLASS}__step`;
  return cx(
    base,
    `${base}--${status}`,
    step.error && `${base}--error`,
    step.loading && `${base}--loading`,
    step.disabled && `${base}--disabled`,
  );
}

/** Keeps the value between the first step and "all done" (= count). */
export function clampStep(value: number, count: number): number {
  return Math.min(Math.max(0, value), count);
}

export interface StepIds {
  label: string;
  panel: string;
}

export function getStepIds(baseId: string, index: number): StepIds {
  return { label: `${baseId}-step-${index}`, panel: `${baseId}-panel-${index}` };
}
