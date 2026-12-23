import {
  cx,
  getFormFieldClassName,
  getFormFieldControlAttributes,
  getFormFieldIds,
  getFormFieldRootAttributes,
  showsFormFieldError,
  type FormFieldOptions,
} from "@nexa-ui/core";
import {
  isValidElement,
  useId,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { Slot } from "../utils/slot";

/** What the control needs to belong to the label and the texts. */
export type FormFieldControlProps = ReturnType<typeof getFormFieldControlAttributes>;

export interface FormFieldProps extends FormFieldOptions, Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  label?: ReactNode;
  helperText?: ReactNode;
  /** Shown instead of the helper text while `invalid` is true. */
  errorText?: ReactNode;
  /** Shown after the label when the field is not required, such as "(optional)". */
  optionalText?: ReactNode;
  /** Id for the control, when you want to choose it yourself. */
  controlId?: string;
  /**
   * The control: one element, or a function that gets the props and gives them
   * to an element deeper inside. With `group` anything goes.
   */
  children: ReactNode | ((props: FormFieldControlProps) => ReactNode);
  ref?: Ref<HTMLDivElement>;
}

/**
 * A label, a hint and an error around any control:
 *
 *   <FormField label="Country" helperText="Where you live" errorText={error} invalid={!!error}>
 *     <select>…</select>
 *   </FormField>
 *
 * The control gets an id, `required`, `disabled` and the ARIA attributes. The
 * kit's own fields have this built in and don't need it.
 */
export function FormField({
  size,
  orientation,
  disabled,
  required,
  invalid,
  fullWidth,
  hideLabel,
  group,
  label,
  helperText,
  errorText,
  optionalText,
  controlId,
  children,
  className,
  ref,
  ...rest
}: FormFieldProps) {
  const options: FormFieldOptions = {
    size,
    orientation,
    disabled,
    required,
    invalid,
    fullWidth,
    hideLabel,
    group,
  };
  const ids = getFormFieldIds(useId());
  if (controlId) ids.control = controlId;
  // An id on the control itself wins; the label has to point to that one.
  const child = isValidElement(children) ? (children as ReactElement<Record<string, unknown>>) : null;
  if (child && !group && typeof child.props.id === "string") ids.control = child.props.id;

  const parts = { label: label != null, helperText: helperText != null, errorText: errorText != null };
  const control = getFormFieldControlAttributes(options, ids, parts);
  const describedBy =
    cx(control["aria-describedby"], child?.props["aria-describedby"] as string) || undefined;

  const labelContent = (
    <>
      {label}
      {required ? (
        <span className="nexa-form-field__required" aria-hidden="true">
          *
        </span>
      ) : (
        optionalText != null && (
          <>
            {" "}
            <span className="nexa-form-field__optional">{optionalText}</span>
          </>
        )
      )}
    </>
  );
  let content: ReactNode;
  if (typeof children === "function") content = children(control);
  else if (child && !group)
    content = (
      <Slot {...control} overrides={{ "aria-describedby": describedBy }}>
        {child}
      </Slot>
    );
  else content = children;

  return (
    <div
      {...rest}
      {...getFormFieldRootAttributes(options, ids, parts)}
      ref={ref}
      className={cx(getFormFieldClassName(options), className)}
    >
      {label != null &&
        (group ? (
          <span className="nexa-form-field__label" id={ids.label}>
            {labelContent}
          </span>
        ) : (
          <label className="nexa-form-field__label" id={ids.label} htmlFor={ids.control}>
            {labelContent}
          </label>
        ))}
      <div className="nexa-form-field__main">
        <div className="nexa-form-field__control">{content}</div>
        {showsFormFieldError(options, parts) ? (
          <p className="nexa-form-field__error" id={ids.error}>
            {errorText}
          </p>
        ) : (
          helperText != null && (
            <p className="nexa-form-field__helper" id={ids.helper}>
              {helperText}
            </p>
          )
        )}
      </div>
    </div>
  );
}
