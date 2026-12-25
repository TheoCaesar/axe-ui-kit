import { cx, getInputGroupClassName, type ButtonVariant, type InputGroupOptions } from "@nexa-ui/core";
import { useId, useMemo, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { ButtonGroupContext } from "../button-group/context";
import { InputGroupContext, type InputGroupContextValue } from "./context";

export interface InputGroupProps extends InputGroupOptions, Omit<HTMLAttributes<HTMLDivElement>, "prefix"> {
  /** Belongs to the first Input in it. */
  label?: ReactNode;
  helperText?: ReactNode;
  /** Shown instead of the helper text while `invalid` is true. */
  errorText?: ReactNode;
  /** Look of the Buttons in it. */
  buttonVariant?: ButtonVariant;
  ref?: Ref<HTMLDivElement>;
}

/**
 * A field with something joined to it: a text, a dropdown or a button.
 *
 *   <InputGroup label="Website">
 *     <InputGroupText>https://</InputGroupText>
 *     <Input placeholder="example.com" />
 *     <Button>Copy</Button>
 *   </InputGroup>
 */
export function InputGroup({
  variant,
  size,
  disabled,
  readOnly,
  required,
  invalid,
  fullWidth,
  label,
  helperText,
  errorText,
  buttonVariant = "secondary",
  className,
  children,
  ...rest
}: InputGroupProps) {
  const id = useId();
  const showError = !!invalid && errorText != null;
  const hasLabel = label != null;
  const hasText = showError || helperText != null;
  const context = useMemo<InputGroupContextValue>(
    () => ({
      options: { variant, size, disabled, readOnly, required, invalid },
      id: `${id}-input`,
      labelId: hasLabel ? `${id}-label` : undefined,
      describedBy: hasText ? `${id}-text` : undefined,
    }),
    [variant, size, disabled, readOnly, required, invalid, id, hasLabel, hasText],
  );
  const forButtons = useMemo(
    () => ({ variant: buttonVariant, size, disabled }),
    [buttonVariant, size, disabled],
  );
  return (
    <div
      {...rest}
      className={cx(getInputGroupClassName({ variant, size, disabled, invalid, fullWidth }), className)}
    >
      {hasLabel && (
        <label className="nexa-input__label" id={context.labelId} htmlFor={context.id}>
          {label}
          {required && (
            <span className="nexa-input__required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <div className="nexa-input-group__row" role="group" aria-labelledby={context.labelId}>
        <InputGroupContext value={context}>
          <ButtonGroupContext value={forButtons}>{children}</ButtonGroupContext>
        </InputGroupContext>
      </div>
      {hasText && (
        <div className="nexa-input__footer">
          <p className={showError ? "nexa-input__error" : "nexa-input__helper"} id={context.describedBy}>
            {showError ? errorText : helperText}
          </p>
        </div>
      )}
    </div>
  );
}

/** A text or icon joined to the field, such as "https://" or "kg". */
export function InputGroupText({
  className,
  ...rest
}: HTMLAttributes<HTMLSpanElement> & { ref?: Ref<HTMLSpanElement> }) {
  return <span {...rest} className={cx("nexa-input-group__text", className)} />;
}
