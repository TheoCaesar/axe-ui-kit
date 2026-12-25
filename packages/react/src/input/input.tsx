import {
  cx,
  getInputClassName,
  getInputCountText,
  getInputIds,
  getInputKeyAction,
  getInputNativeAttributes,
  isInputClearVisible,
  showsInputError,
  getGroupedInputOptions,
  type InputOptions,
} from "@nexa-ui/core";
import {
  use,
  useId,
  useRef,
  type ChangeEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { InputGroupContext } from "../input-group/context";
import { mergeRefs } from "../utils/merge-refs";
import { useControllableState } from "../utils/use-controllable-state";

type NativeInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size" | "prefix" | "value" | "defaultValue" | "disabled" | "readOnly" | "required"
>;

export interface InputProps extends NativeInputProps, InputOptions {
  /** Controlled value. Pair with `onValueChange` (or `onChange`). */
  value?: string;
  /** Starting value when uncontrolled. */
  defaultValue?: string;
  /** Called with the new string on typing and on clear. */
  onValueChange?: (value: string) => void;
  /** Called after the clear button or Escape emptied the field. */
  onClear?: () => void;
  label?: ReactNode;
  helperText?: ReactNode;
  /** Shown instead of the helper text while `invalid` is true. */
  errorText?: ReactNode;
  /** Content before the text, inside the box (icon, unit, "https://"). */
  prefix?: ReactNode;
  /** Content after the text, inside the box. */
  suffix?: ReactNode;
  /** Accessible name of the clear button. */
  clearLabel?: string;
  /** Class for the root element; `className` is also applied there. */
  className?: string;
  /** Class for the native <input>. */
  inputClassName?: string;
  /** Ref to the native <input>. */
  ref?: Ref<HTMLInputElement>;
}

/**
 * Text field with label, helper/error text, prefix/suffix slots, clear button,
 * loading spinner and character counter. Works controlled (`value`) or
 * uncontrolled (`defaultValue`). `ref` and unknown props go to the <input>.
 */
export function Input({
  variant,
  size,
  disabled,
  readOnly,
  required,
  invalid,
  loading,
  clearable,
  showCount,
  fullWidth,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onChange,
  onKeyDown,
  onClear,
  label,
  helperText,
  errorText,
  prefix,
  suffix,
  clearLabel = "Clear",
  className,
  inputClassName,
  id,
  maxLength,
  "aria-describedby": ariaDescribedBy,
  ref,
  ...rest
}: InputProps) {
  const group = use(InputGroupContext);
  const options: InputOptions = getGroupedInputOptions(
    {
      variant,
      size,
      disabled,
      readOnly,
      required,
      invalid,
      loading,
      clearable,
      showCount,
      fullWidth,
    },
    group?.options,
  );
  // The label of an InputGroup belongs to the field that has no name of its own.
  const named =
    group && label == null && !id && !rest["aria-label"] && !rest["aria-labelledby"] ? group : null;
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const inputRef = useRef<HTMLInputElement>(null);

  const baseId = useId();
  const ids = getInputIds(baseId);
  if (id ?? named?.id) ids.input = (id ?? named?.id)!;

  const countText = showCount ? getInputCountText(value, maxLength) : null;
  const parts = { helperText: helperText != null, errorText: errorText != null, count: countText != null };
  const native = getInputNativeAttributes(options, ids, parts);
  const showError = showsInputError(options, parts);

  const clear = () => {
    setValue("");
    onClear?.();
    inputRef.current?.focus();
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setValue(event.target.value);
    onChange?.(event);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (getInputKeyAction(event.key, options, value) === "clear") {
      event.preventDefault();
      clear();
    }
  };

  return (
    <div className={cx(getInputClassName(options), className)}>
      {label != null && (
        <label className="nexa-input__label" id={ids.label} htmlFor={ids.input}>
          {label}
          {options.required && (
            <span className="nexa-input__required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <div className="nexa-input__control">
        {prefix != null && <span className="nexa-input__prefix">{prefix}</span>}
        <input
          {...rest}
          {...native}
          aria-describedby={cx(native["aria-describedby"], named?.describedBy, ariaDescribedBy) || undefined}
          ref={mergeRefs(inputRef, ref)}
          className={cx("nexa-input__native", inputClassName)}
          value={value}
          maxLength={maxLength}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
        />
        {loading && <span className="nexa-input__spinner" aria-hidden="true" />}
        {isInputClearVisible(options, value) && (
          <button type="button" className="nexa-input__clear" aria-label={clearLabel} onClick={clear}>
            <span aria-hidden="true">×</span>
          </button>
        )}
        {suffix != null && <span className="nexa-input__suffix">{suffix}</span>}
      </div>
      {(helperText != null || showError || countText != null) && (
        <div className="nexa-input__footer">
          {showError ? (
            <p className="nexa-input__error" id={ids.error}>
              {errorText}
            </p>
          ) : (
            helperText != null && (
              <p className="nexa-input__helper" id={ids.helper}>
                {helperText}
              </p>
            )
          )}
          {countText != null && (
            <span className="nexa-input__count" id={ids.count}>
              {countText}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
