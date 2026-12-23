import {
  NUMBER_INPUT_DOWN_ICON_PATH,
  NUMBER_INPUT_LABELS,
  NUMBER_INPUT_MINUS_ICON_PATH,
  NUMBER_INPUT_PLUS_ICON_PATH,
  NUMBER_INPUT_UP_ICON_PATH,
  attachNumberWheel,
  attachStepButton,
  canStepNumber,
  clampNumber,
  commitNumberText,
  cx,
  formatNumber,
  getInputIds,
  getInputNativeAttributes,
  getNumberInputAttributes,
  getNumberInputClassName,
  getNumberInputKeyAction,
  resolveOptions,
  showsInputError,
  stepNumber,
  type NumberInputLabels,
  type NumberInputOptions,
  type NumberInputRules,
} from "@nexa-ui/core";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { FieldShell, type FieldProps } from "../listbox/listbox";
import { PathIcon } from "../utils/icon";
import { mergeRefs } from "../utils/merge-refs";
import { useControllableState } from "../utils/use-controllable-state";
import { useLatest } from "../utils/use-latest";

type NativeProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  | "value"
  | "defaultValue"
  | "size"
  | "min"
  | "max"
  | "step"
  | "prefix"
  | "type"
  | "disabled"
  | "readOnly"
  | "required"
>;

export interface NumberInputProps extends NativeProps, NumberInputOptions, NumberInputRules, FieldProps {
  /** Controlled value; null means empty. */
  value?: number | null;
  defaultValue?: number | null;
  /** Called on every step, and for typed text on Enter or when leaving the field. */
  onValueChange?: (value: number | null) => void;
  /** Let the mouse wheel step while the field has focus. */
  stepOnWheel?: boolean;
  /** Content before the number, inside the box. */
  prefix?: ReactNode;
  /** Content after the number, such as a unit. */
  suffix?: ReactNode;
  /** Names of the buttons, e.g. to translate them. */
  labels?: Partial<NumberInputLabels>;
  /** Ref to the text field. */
  ref?: Ref<HTMLInputElement>;
}

/**
 * A field for a number, with buttons and arrow keys to step.
 *
 *   <NumberInput label="Guests" min={1} max={12} value={guests} onValueChange={setGuests} />
 *   <NumberInput label="Price" locale="nl-NL" format={{ style: "currency", currency: "EUR" }} />
 *
 * `ref` and unknown props go to the text field.
 */
export function NumberInput({
  variant,
  size,
  disabled,
  readOnly,
  required,
  invalid,
  fullWidth,
  buttons = "stacked",
  min,
  max,
  step,
  largeStep,
  precision,
  locale,
  format,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  stepOnWheel = false,
  label,
  helperText,
  errorText,
  name,
  prefix,
  suffix,
  labels,
  className,
  id,
  onChange,
  onKeyDown,
  onBlur,
  "aria-describedby": ariaDescribedBy,
  ref,
  ...rest
}: NumberInputProps) {
  const options: NumberInputOptions = {
    variant,
    size,
    disabled,
    readOnly,
    required,
    invalid,
    fullWidth,
    buttons,
  };
  const rules: NumberInputRules = { min, max, step, largeStep, precision, locale, format };
  const texts = resolveOptions(NUMBER_INPUT_LABELS, labels);
  const locked = !!disabled || !!readOnly;
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  /** What is being typed; null when not typing. */
  const [typed, setTyped] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMemo(() => mergeRefs(inputRef, ref), [ref]);

  const ids = getInputIds(useId());
  if (id) ids.input = id;
  const parts = { helperText: helperText != null, errorText: errorText != null };
  const native = getInputNativeAttributes(options, ids, parts);

  /** The value, with what is being typed. */
  const getCurrent = () => {
    const result = typed === null ? null : commitNumberText(typed, rules);
    return result && !result.ignore ? result.value : value;
  };
  const change = (next: number | null) => {
    setTyped(null);
    setValue(next);
  };
  /** False when there is nothing more to step to. */
  const stepBy = (direction: 1 | -1, large = false): boolean => {
    if (locked) return false;
    const next = stepNumber(getCurrent(), direction, rules, large);
    change(next);
    return canStepNumber(next, direction, rules);
  };

  const latest = useLatest({ stepBy, isWheelEnabled: stepOnWheel && !locked });
  useEffect(() => {
    const input = inputRef.current!;
    return attachNumberWheel(input, {
      isEnabled: () => latest.current.isWheelEnabled && document.activeElement === input,
      step: (direction) => latest.current.stepBy(direction),
    });
  }, [latest]);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || locked) return;
    const action = getNumberInputKeyAction(event, rules);
    if (action?.type === "commit") {
      // First make it the value; the next Enter sends the form.
      if (typed === null) return;
      change(getCurrent());
    } else if (action?.type === "step") stepBy(action.direction, action.large);
    else if (action?.type === "limit") change(clampNumber(action.limit === "min" ? min! : max!, rules));
    else return;
    event.preventDefault();
  };
  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    onBlur?.(event);
    // Not a number: back to what it was.
    if (typed !== null) change(getCurrent());
  };

  const renderButton = (direction: 1 | -1, icon: string) => (
    <StepButton
      className={cx(
        "nexa-number-input__step",
        `nexa-number-input__step--${direction === 1 ? "increase" : "decrease"}`,
      )}
      label={direction === 1 ? texts.increase : texts.decrease}
      icon={icon}
      disabled={locked || !canStepNumber(value, direction, rules)}
      onStep={() => stepBy(direction)}
    />
  );

  return (
    <FieldShell
      className={cx(getNumberInputClassName(options), className)}
      ids={ids}
      label={label}
      helperText={helperText}
      errorText={errorText}
      showError={showsInputError(options, parts)}
      required={required}
      disabled={disabled}
      name={name}
      values={value === null ? [] : [String(value)]}
    >
      <div className="nexa-input__control">
        {buttons === "sides" && renderButton(-1, NUMBER_INPUT_MINUS_ICON_PATH)}
        {prefix != null && <span className="nexa-input__prefix">{prefix}</span>}
        <input
          autoComplete="off"
          {...getNumberInputAttributes(value, rules)}
          {...rest}
          {...native}
          type="text"
          ref={mergedRef}
          className="nexa-input__native"
          aria-describedby={cx(native["aria-describedby"], ariaDescribedBy) || undefined}
          value={typed ?? formatNumber(value, rules)}
          onChange={(event) => {
            setTyped(event.target.value);
            onChange?.(event);
          }}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
        />
        {suffix != null && <span className="nexa-input__suffix">{suffix}</span>}
        {buttons === "stacked" && (
          <span className="nexa-number-input__steps">
            {renderButton(1, NUMBER_INPUT_UP_ICON_PATH)}
            {renderButton(-1, NUMBER_INPUT_DOWN_ICON_PATH)}
          </span>
        )}
        {buttons === "sides" && renderButton(1, NUMBER_INPUT_PLUS_ICON_PATH)}
      </div>
    </FieldShell>
  );
}

/** Steps on a press, and keeps going while held. Not in the tab order: the arrow keys do the same. */
function StepButton({
  className,
  label,
  icon,
  disabled,
  onStep,
}: {
  className: string;
  label: string;
  icon: string;
  disabled: boolean;
  onStep: () => boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const latest = useLatest(onStep);
  useEffect(() => attachStepButton(ref.current!, () => latest.current()), [latest]);
  return (
    <button
      ref={ref}
      type="button"
      tabIndex={-1}
      className={className}
      aria-label={label}
      disabled={disabled}
    >
      <PathIcon d={icon} />
    </button>
  );
}
