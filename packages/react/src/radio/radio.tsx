import {
  cx,
  getRadioClassName,
  getRadioGroupAttributes,
  getRadioGroupClassName,
  getRadioGroupIds,
  getRadioIds,
  getRadioInputAttributes,
  isRadioGroupLocked,
  shouldBlockRadioKey,
  showsRadioGroupError,
  type RadioGroupOptions,
} from "@nexa-ui/core";
import {
  createContext,
  useContext,
  useId,
  type ChangeEvent,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from "react";
import { useControllableState } from "../utils/use-controllable-state";

interface RadioGroupContextValue {
  options: RadioGroupOptions;
  baseId: string;
  name: string;
  value: string | null;
  select: (value: string) => void;
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

export interface RadioGroupProps
  extends RadioGroupOptions, Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** Controlled selected value (`null` for none). */
  value?: string | null;
  /** Starting value when uncontrolled. */
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  /** Shared `name` of the radios, for form submission. Generated when not given. */
  name?: string;
  /** Visible label of the group. Without it, pass `aria-label` or `aria-labelledby`. */
  label?: ReactNode;
  helperText?: ReactNode;
  /** Shown instead of the helper text while `invalid` is true. */
  errorText?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

/**
 * A set of options where exactly one can be chosen.
 *
 *   <RadioGroup label="Shipping" defaultValue="standard">
 *     <Radio value="standard">Standard</Radio>
 *     <Radio value="express" description="1–2 business days">Express</Radio>
 *   </RadioGroup>
 */
export function RadioGroup({
  variant,
  size,
  orientation,
  labelPosition,
  disabled,
  readOnly,
  required,
  invalid,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  name,
  label,
  helperText,
  errorText,
  className,
  children,
  onKeyDown,
  ref,
  ...rest
}: RadioGroupProps) {
  const options: RadioGroupOptions = {
    variant,
    size,
    orientation,
    labelPosition,
    disabled,
    readOnly,
    required,
    invalid,
  };
  const [value, setValue] = useControllableState<string | null>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange as ((value: string | null) => void) | undefined,
  });
  const baseId = useId();
  const ids = getRadioGroupIds(baseId);
  const parts = { label: label != null, helperText: helperText != null, errorText: errorText != null };
  const showError = showsRadioGroupError(options, parts);

  const ctx: RadioGroupContextValue = {
    options,
    baseId,
    name: name ?? baseId,
    value,
    select: setValue,
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    // Read-only: stop the browser from moving the selection with arrow keys or Space.
    if (shouldBlockRadioKey(event.key, options)) event.preventDefault();
  };

  return (
    <RadioGroupContext.Provider value={ctx}>
      <div
        {...rest}
        {...getRadioGroupAttributes(options, ids, parts)}
        ref={ref}
        className={cx(getRadioGroupClassName(options), className)}
        onKeyDown={handleKeyDown}
      >
        {label != null && (
          <span className="nexa-radio-group__label" id={ids.label}>
            {label}
            {required && (
              <span className="nexa-radio-group__required" aria-hidden="true">
                *
              </span>
            )}
          </span>
        )}
        <div className="nexa-radio-group__items">{children}</div>
        {showError ? (
          <p className="nexa-radio-group__error" id={ids.error}>
            {errorText}
          </p>
        ) : (
          helperText != null && (
            <p className="nexa-radio-group__helper" id={ids.helper}>
              {helperText}
            </p>
          )
        )}
      </div>
    </RadioGroupContext.Provider>
  );
}

type NativeRadioProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "value" | "checked" | "defaultChecked" | "name" | "children" | "size"
>;

export interface RadioProps extends NativeRadioProps {
  value: string;
  /** The label. */
  children?: ReactNode;
  /** Smaller text under the label, read as the radio's description. */
  description?: ReactNode;
  /** Class for the option's root element. */
  className?: string;
  /** Ref to the native <input type="radio">. */
  ref?: Ref<HTMLInputElement>;
}

/** One option of a RadioGroup. `ref` and native props go to the real radio. */
export function Radio({
  value,
  disabled,
  children,
  description,
  className,
  onChange,
  onClick,
  ref,
  ...rest
}: RadioProps) {
  const ctx = useContext(RadioGroupContext);
  if (!ctx) throw new Error("<Radio> must be used inside <RadioGroup>.");
  const item = { value, selected: ctx.value, disabled, name: ctx.name };
  const ids = getRadioIds(ctx.baseId, value);
  const hasDescription = description != null;

  const handleClick = (event: MouseEvent<HTMLInputElement>) => {
    onClick?.(event);
    // Read-only: cancel the native check.
    if (isRadioGroupLocked(ctx.options)) event.preventDefault();
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (isRadioGroupLocked(ctx.options)) return;
    ctx.select(value);
    onChange?.(event);
  };

  return (
    <div className={cx(getRadioClassName(ctx.options, item), className)}>
      <label className="nexa-radio__main">
        <span className="nexa-radio__control">
          <input
            {...rest}
            {...getRadioInputAttributes(ctx.options, item, ids, { description: hasDescription })}
            ref={ref}
            className="nexa-radio__input"
            onClick={handleClick}
            onChange={handleChange}
          />
          <span className="nexa-radio__circle" aria-hidden="true" />
        </span>
        <span className="nexa-radio__label">{children}</span>
      </label>
      {hasDescription && (
        <p className="nexa-radio__description" id={ids.description}>
          {description}
        </p>
      )}
    </div>
  );
}
