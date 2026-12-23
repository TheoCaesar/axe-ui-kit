import {
  cx,
  getSwitchClassName,
  getSwitchDataState,
  getSwitchIds,
  getSwitchInputAttributes,
  getSwitchKeyAction,
  isSwitchLocked,
  showsSwitchError,
  type SwitchOptions,
} from "@nexa-ui/core";
import {
  useId,
  type ChangeEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { useControllableState } from "../utils/use-controllable-state";

type NativeSwitchProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  | "type"
  | "size"
  | "color"
  | "role"
  | "checked"
  | "defaultChecked"
  | "disabled"
  | "readOnly"
  | "required"
  | "children"
>;

export interface SwitchProps extends NativeSwitchProps, Omit<SwitchOptions, "checked"> {
  /** Controlled state. */
  checked?: boolean;
  /** Starting state when uncontrolled. */
  defaultChecked?: boolean;
  /** Called with the new state when the user toggles. */
  onCheckedChange?: (checked: boolean) => void;
  /** The label. */
  children?: ReactNode;
  helperText?: ReactNode;
  /** Shown instead of the helper text while `invalid` is true. */
  errorText?: ReactNode;
  /** Class for the root element. */
  className?: string;
  /** Ref to the native <input role="switch">. */
  ref?: Ref<HTMLInputElement>;
}

/**
 * On/off switch for settings that apply immediately.
 * Controlled (`checked` + `onCheckedChange`) or uncontrolled (`defaultChecked`).
 * `ref`, `name`, `value` and other native props go to the real input.
 *
 *   <Switch defaultChecked onCheckedChange={save}>Wi-Fi</Switch>
 */
export function Switch({
  size,
  color,
  labelPosition,
  disabled,
  readOnly,
  required,
  invalid,
  loading,
  showIcons,
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  onChange,
  onKeyDown,
  children,
  helperText,
  errorText,
  className,
  id,
  ref,
  ...rest
}: SwitchProps) {
  const [checked, setChecked] = useControllableState<boolean>({
    value: checkedProp,
    defaultValue: defaultChecked,
    onChange: onCheckedChange,
  });
  const options: SwitchOptions = {
    size,
    color,
    labelPosition,
    checked,
    disabled,
    readOnly,
    required,
    invalid,
    loading,
    showIcons,
  };

  const baseId = useId();
  const ids = getSwitchIds(baseId);
  if (id) ids.input = id;

  const parts = { helperText: helperText != null, errorText: errorText != null };
  const attrs = getSwitchInputAttributes(options, ids, parts);
  const showError = showsSwitchError(options, parts);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    // Locked: React puts the controlled `checked` back after this returns.
    if (isSwitchLocked(options)) return;
    setChecked(!checked);
    onChange?.(event);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || getSwitchKeyAction(event.key) !== "toggle") return;
    event.preventDefault();
    if (!isSwitchLocked(options)) setChecked(!checked);
  };

  return (
    <div className={cx(getSwitchClassName(options), className)} data-state={getSwitchDataState(checked)}>
      <label className="nexa-switch__main">
        <span className="nexa-switch__control">
          <input
            {...rest}
            {...attrs}
            ref={ref}
            className="nexa-switch__input"
            onChange={handleChange}
            onKeyDown={handleKeyDown}
          />
          <span className="nexa-switch__track" aria-hidden="true">
            <span className="nexa-switch__thumb">
              <svg className="nexa-switch__icon nexa-switch__icon--on" viewBox="0 0 16 16">
                <path
                  d="M3.5 8.5l3 3 6-7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <svg className="nexa-switch__icon nexa-switch__icon--off" viewBox="0 0 16 16">
                <path
                  d="M4.5 4.5l7 7m0-7l-7 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
              <span className="nexa-switch__spinner" />
            </span>
          </span>
        </span>
        <span className="nexa-switch__label">
          {children}
          {required && children != null && (
            <span className="nexa-switch__required" aria-hidden="true">
              *
            </span>
          )}
        </span>
      </label>
      {showError ? (
        <p className="nexa-switch__error" id={ids.error}>
          {errorText}
        </p>
      ) : (
        helperText != null && (
          <p className="nexa-switch__helper" id={ids.helper}>
            {helperText}
          </p>
        )
      )}
    </div>
  );
}
