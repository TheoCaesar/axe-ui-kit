import {
  cx,
  getCheckboxClassName,
  getCheckboxDataState,
  getCheckboxIds,
  getCheckboxInputAttributes,
  getNextCheckedState,
  isCheckboxLocked,
  showsCheckboxError,
  type CheckboxOptions,
  type CheckedState,
} from "@nexa-ui/core";
import {
  useEffect,
  useId,
  useRef,
  type ChangeEvent,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import { mergeRefs } from "../utils/merge-refs";
import { useControllableState } from "../utils/use-controllable-state";

type NativeCheckboxProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "size" | "checked" | "defaultChecked" | "disabled" | "readOnly" | "required" | "children"
>;

export interface CheckboxProps extends NativeCheckboxProps, Omit<CheckboxOptions, "checked"> {
  /** Controlled state: `true`, `false` or `"indeterminate"`. */
  checked?: CheckedState;
  /** Starting state when uncontrolled. */
  defaultChecked?: CheckedState;
  /** Called with the new state when the user toggles. */
  onCheckedChange?: (checked: boolean) => void;
  /** The label. */
  children?: ReactNode;
  helperText?: ReactNode;
  /** Shown instead of the helper text while `invalid` is true. */
  errorText?: ReactNode;
  /** Class for the root element. */
  className?: string;
  /** Ref to the native <input type="checkbox">. */
  ref?: Ref<HTMLInputElement>;
}

const CheckIcon = () => (
  <svg className="nexa-checkbox__icon nexa-checkbox__icon--check" viewBox="0 0 16 16" aria-hidden="true">
    <path
      d="M3.5 8.5l3 3 6-7"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const DashIcon = () => (
  <svg className="nexa-checkbox__icon nexa-checkbox__icon--dash" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M4 8h8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/**
 * Checkbox with label, helper/error text and an indeterminate state.
 * Controlled (`checked` + `onCheckedChange`) or uncontrolled (`defaultChecked`).
 * `ref`, `name`, `value` and other native props go to the real checkbox.
 */
export function Checkbox({
  variant,
  size,
  labelPosition,
  disabled,
  readOnly,
  required,
  invalid,
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  onChange,
  children,
  helperText,
  errorText,
  className,
  id,
  ref,
  ...rest
}: CheckboxProps) {
  const [checked, setChecked] = useControllableState<CheckedState>({
    value: checkedProp,
    defaultValue: defaultChecked,
    onChange: onCheckedChange as ((value: CheckedState) => void) | undefined,
  });
  const options: CheckboxOptions = {
    variant,
    size,
    labelPosition,
    checked,
    disabled,
    readOnly,
    required,
    invalid,
  };

  const baseId = useId();
  const ids = getCheckboxIds(baseId);
  if (id) ids.input = id;

  const parts = { helperText: helperText != null, errorText: errorText != null };
  const { indeterminate, ...attrs } = getCheckboxInputAttributes(options, ids, parts);
  const showError = showsCheckboxError(options, parts);

  // `indeterminate` is a DOM property with no HTML attribute, so it is set by hand.
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  }, [indeterminate]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    // Read-only: React puts the controlled `checked` back after this returns.
    if (isCheckboxLocked(options)) return;
    setChecked(getNextCheckedState(checked));
    onChange?.(event);
  };

  return (
    <div className={cx(getCheckboxClassName(options), className)} data-state={getCheckboxDataState(checked)}>
      <label className="nexa-checkbox__main">
        <span className="nexa-checkbox__control">
          <input
            {...rest}
            {...attrs}
            ref={mergeRefs(inputRef, ref)}
            className="nexa-checkbox__input"
            onChange={handleChange}
          />
          <span className="nexa-checkbox__box" aria-hidden="true">
            <CheckIcon />
            <DashIcon />
          </span>
        </span>
        <span className="nexa-checkbox__label">
          {children}
          {required && children != null && (
            <span className="nexa-checkbox__required" aria-hidden="true">
              *
            </span>
          )}
        </span>
      </label>
      {showError ? (
        <p className="nexa-checkbox__error" id={ids.error}>
          {errorText}
        </p>
      ) : (
        helperText != null && (
          <p className="nexa-checkbox__helper" id={ids.helper}>
            {helperText}
          </p>
        )
      )}
    </div>
  );
}
