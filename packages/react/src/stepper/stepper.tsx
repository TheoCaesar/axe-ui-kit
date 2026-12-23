import {
  STEPPER_CHECK_ICON_PATH,
  STEPPER_ERROR_ICON_PATH,
  STEPPER_LABELS,
  clampStep,
  cx,
  getStepClassName,
  getStepIds,
  getStepIndicator,
  getStepStatus,
  getStepStatusText,
  getStepperClassName,
  isStepClickable,
  type StepOptions,
  type StepperLabels,
  type StepperOptions,
} from "@nexa-ui/core";
import {
  Children,
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import { Button, type ButtonProps } from "../button/button";
import { PathIcon } from "../utils/icon";
import { mergeRefs } from "../utils/merge-refs";
import { useControllableState } from "../utils/use-controllable-state";

interface StepperContextValue {
  options: StepperOptions;
  labels: StepperLabels;
  baseId: string;
  value: number;
  count: number;
  setCount: (count: number) => void;
  setValue: (value: number) => void;
}
const StepperContext = createContext<StepperContextValue | null>(null);
/** The position of a step, provided by StepperList. */
const StepIndexContext = createContext(-1);

function useStepperContext(component: string): StepperContextValue {
  const ctx = useContext(StepperContext);
  if (!ctx) throw new Error(`<${component}> must be used inside <Stepper>.`);
  return ctx;
}

/** For your own buttons and texts inside a <Stepper>. */
export function useStepper() {
  const { value, count, setValue } = useStepperContext("useStepper()");
  return {
    /** Index of the current step, from 0. Equal to `count` when everything is done. */
    value,
    count,
    isFirst: value <= 0,
    isLast: value === count - 1,
    isComplete: count > 0 && value >= count,
    setStep: (step: number) => setValue(clampStep(step, count)),
    next: () => setValue(clampStep(value + 1, count)),
    previous: () => setValue(clampStep(value - 1, count)),
  };
}

export interface StepperProps extends StepperOptions, Omit<HTMLAttributes<HTMLDivElement>, "defaultValue"> {
  /** Controlled index of the current step, from 0. The number of steps means "all done". */
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Texts, for translation. */
  labels?: Partial<StepperLabels>;
  ref?: Ref<HTMLDivElement>;
}

/**
 *   <Stepper defaultValue={0}>
 *     <StepperList aria-label="Checkout">
 *       <Step label="Address" />
 *       <Step label="Payment" description="Card or invoice" />
 *     </StepperList>
 *     <StepperPanel step={0}>…</StepperPanel>
 *     <StepperPanel step={1}>…</StepperPanel>
 *     <StepperPanel step="complete">All done!</StepperPanel>
 *     <StepperPrevious>Back</StepperPrevious>
 *     <StepperNext>Next</StepperNext>
 *   </Stepper>
 */
export function Stepper({
  orientation,
  variant,
  size,
  labelPosition,
  clickable,
  linear,
  value: valueProp,
  defaultValue = 0,
  onValueChange,
  labels,
  className,
  ...rest
}: StepperProps) {
  const options = { orientation, variant, size, labelPosition, clickable, linear };
  const [value, setValue] = useControllableState({ value: valueProp, defaultValue, onChange: onValueChange });
  const [count, setCount] = useState(0);
  const context: StepperContextValue = {
    options,
    labels: { ...STEPPER_LABELS, ...labels },
    baseId: useId(),
    value,
    count,
    setCount,
    setValue,
  };
  return (
    <StepperContext.Provider value={context}>
      <div {...rest} className={cx(getStepperClassName(options), className)} />
    </StepperContext.Provider>
  );
}

/** The steps, in order. Every direct child counts as one step. Give it an `aria-label`. */
export function StepperList({ children, className, ...props }: HTMLAttributes<HTMLOListElement>) {
  const { setCount } = useStepperContext("StepperList");
  const steps = Children.toArray(children);
  const count = steps.length;
  useLayoutEffect(() => setCount(count), [setCount, count]);
  return (
    <ol {...props} className={cx("nexa-stepper__list", className)}>
      {steps.map((step, index) => (
        <StepIndexContext.Provider key={index} value={index}>
          {step}
        </StepIndexContext.Provider>
      ))}
    </ol>
  );
}

export interface StepProps extends StepOptions, Omit<HTMLAttributes<HTMLLIElement>, "onError"> {
  label: ReactNode;
  description?: ReactNode;
  /** Shows "Optional" under the label. */
  optional?: boolean;
  /** Shown in the circle instead of the number. */
  icon?: ReactNode;
  /** Content under the step, visible while it is the current one. For vertical steppers. */
  children?: ReactNode;
  ref?: Ref<HTMLLIElement>;
}

export function Step({
  label,
  description,
  optional,
  icon,
  completed,
  error,
  loading,
  disabled,
  className,
  children,
  ...props
}: StepProps) {
  const { options, labels, baseId, value, setValue } = useStepperContext("Step");
  const index = useContext(StepIndexContext);
  if (index === -1) throw new Error("<Step> must be used inside <StepperList>.");
  const step = { completed, error, loading, disabled };
  const status = getStepStatus(index, value, completed);
  const indicator = getStepIndicator(status, step);
  const statusText = getStepStatusText(indicator, labels);

  const header = {
    className: "nexa-stepper__header",
    "aria-current": status === "current" ? ("step" as const) : undefined,
    children: (
      <>
        <span className="nexa-stepper__indicator" aria-hidden="true">
          {indicator === "error" && <PathIcon d={STEPPER_ERROR_ICON_PATH} />}
          {indicator === "loading" && <span className="nexa-stepper__spinner" />}
          {indicator === "check" && <PathIcon d={STEPPER_CHECK_ICON_PATH} />}
          {indicator === "number" && (icon ?? index + 1)}
        </span>
        <span className="nexa-stepper__text">
          <span className="nexa-stepper__label" id={getStepIds(baseId, index).label}>
            {label}
          </span>
          {description != null && <span className="nexa-stepper__description">{description}</span>}
          {optional && <span className="nexa-stepper__optional">{labels.optional}</span>}
          {statusText && <span className="nexa-stepper__status">{statusText}</span>}
        </span>
      </>
    ),
  };
  return (
    <li {...props} className={cx(getStepClassName(status, step), className)}>
      {isStepClickable(index, value, options, step) ? (
        <button {...header} type="button" onClick={() => setValue(index)} />
      ) : (
        <div {...header} />
      )}
      <span className="nexa-stepper__separator" aria-hidden="true" />
      {children != null && (
        <div className="nexa-stepper__inline" hidden={status !== "current"}>
          {children}
        </div>
      )}
    </li>
  );
}

export interface StepperPanelProps extends HTMLAttributes<HTMLDivElement> {
  /** Which step this belongs to, from 0; "complete" shows after the last step. */
  step: number | "complete";
}

/** The content of one step. Stays mounted while hidden, so forms keep what was typed. */
export function StepperPanel({ step, className, ...props }: StepperPanelProps) {
  const { baseId, value, count } = useStepperContext("StepperPanel");
  const visible = step === "complete" ? count > 0 && value >= count : step === value;
  const ids = step === "complete" ? null : getStepIds(baseId, step);
  return (
    <div
      role="group"
      id={ids?.panel}
      aria-labelledby={ids?.label}
      {...props}
      hidden={!visible}
      className={cx("nexa-stepper__panel", className)}
    />
  );
}

/**
 * A disabled button would lose keyboard focus the moment the end is reached,
 * so these only look disabled (aria-disabled) and ignore the click.
 */
function StepButton({ inert, go, onClick, ref, ...props }: ButtonProps & { inert: boolean; go: () => void }) {
  return (
    <Button
      {...props}
      ref={mergeRefs(ref, (button) => {
        // Button sets aria-disabled itself, from `disabled`; this adds it without the native attribute.
        if (inert) button?.setAttribute("aria-disabled", "true");
        else button?.removeAttribute("aria-disabled");
      })}
      onClick={(event) => {
        if (inert) return;
        onClick?.(event);
        if (!event.defaultPrevented) go();
      }}
    />
  );
}

/** Goes to the next step; after the last one, to "complete". `event.preventDefault()` in onClick stops it. */
export function StepperNext(props: ButtonProps) {
  const { next, isComplete } = useStepper();
  return <StepButton {...props} inert={isComplete} go={next} />;
}

export function StepperPrevious(props: ButtonProps) {
  const { previous, isFirst } = useStepper();
  return <StepButton variant="secondary" {...props} inert={isFirst} go={previous} />;
}
