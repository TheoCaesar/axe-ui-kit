import {
  autoResizeTextarea,
  cx,
  getTextareaClassName,
  getTextareaCountText,
  getTextareaIds,
  getTextareaNativeAttributes,
  showsTextareaError,
  type TextareaOptions,
} from "@nexa-ui/core";
import {
  useId,
  useLayoutEffect,
  useRef,
  type ChangeEvent,
  type ReactNode,
  type Ref,
  type TextareaHTMLAttributes,
} from "react";
import { mergeRefs } from "../utils/merge-refs";
import { useControllableState } from "../utils/use-controllable-state";

type NativeTextareaProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "value" | "defaultValue" | "disabled" | "readOnly" | "required"
>;

export interface TextareaProps extends NativeTextareaProps, TextareaOptions {
  /** Controlled value. Pair with `onValueChange` (or `onChange`). */
  value?: string;
  /** Starting value when uncontrolled. */
  defaultValue?: string;
  /** Called with the new text on every change. */
  onValueChange?: (value: string) => void;
  label?: ReactNode;
  helperText?: ReactNode;
  /** Shown instead of the helper text while `invalid` is true. */
  errorText?: ReactNode;
  /** Visible rows; also the minimum height with `autoResize`. Default 3. */
  rows?: number;
  /** With `autoResize`: the height stops growing here and a scrollbar appears. */
  maxRows?: number;
  /** Class for the root element. */
  className?: string;
  /** Class for the native <textarea>. */
  textareaClassName?: string;
  /** Ref to the native <textarea>. */
  ref?: Ref<HTMLTextAreaElement>;
}

/**
 * Multi-line text field with label, helper/error text, character counter,
 * resize handle control and auto-resize. Controlled (`value`) or uncontrolled
 * (`defaultValue`). `ref` and unknown props go to the <textarea>.
 *
 *   <Textarea label="Comment" autoResize maxRows={8} maxLength={500} showCount />
 */
export function Textarea({
  variant,
  size,
  resize,
  autoResize,
  disabled,
  readOnly,
  required,
  invalid,
  showCount,
  fullWidth,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onChange,
  label,
  helperText,
  errorText,
  rows = 3,
  maxRows,
  className,
  textareaClassName,
  id,
  maxLength,
  "aria-describedby": ariaDescribedBy,
  ref,
  ...rest
}: TextareaProps) {
  const options: TextareaOptions = {
    variant,
    size,
    resize,
    autoResize,
    disabled,
    readOnly,
    required,
    invalid,
    showCount,
    fullWidth,
  };
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Before paint, so the user never sees the old height for a frame.
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!autoResize || !el) return;
    autoResizeTextarea(el, getComputedStyle(el), rows, maxRows);
  }, [autoResize, value, rows, maxRows]);

  const baseId = useId();
  const ids = getTextareaIds(baseId);
  if (id) ids.textarea = id;

  const countText = showCount ? getTextareaCountText(value, maxLength) : null;
  const parts = { helperText: helperText != null, errorText: errorText != null, count: countText != null };
  const native = getTextareaNativeAttributes(options, ids, parts);
  const showError = showsTextareaError(options, parts);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setValue(event.target.value);
    onChange?.(event);
  };

  return (
    <div className={cx(getTextareaClassName(options), className)}>
      {label != null && (
        <label className="nexa-textarea__label" id={ids.label} htmlFor={ids.textarea}>
          {label}
          {required && (
            <span className="nexa-textarea__required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <div className="nexa-textarea__control">
        <textarea
          {...rest}
          {...native}
          aria-describedby={cx(native["aria-describedby"], ariaDescribedBy) || undefined}
          ref={mergeRefs(textareaRef, ref)}
          className={cx("nexa-textarea__native", textareaClassName)}
          rows={rows}
          value={value}
          maxLength={maxLength}
          onChange={handleChange}
        />
      </div>
      {(helperText != null || showError || countText != null) && (
        <div className="nexa-textarea__footer">
          {showError ? (
            <p className="nexa-textarea__error" id={ids.error}>
              {errorText}
            </p>
          ) : (
            helperText != null && (
              <p className="nexa-textarea__helper" id={ids.helper}>
                {helperText}
              </p>
            )
          )}
          {countText != null && (
            <span className="nexa-textarea__count" id={ids.count}>
              {countText}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
