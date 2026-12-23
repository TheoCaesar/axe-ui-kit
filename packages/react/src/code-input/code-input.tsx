import {
  cleanCode,
  cx,
  getCodeInputAttributes,
  getCodeInputClassName,
  getCodeKeyPosition,
  getCodeSelection,
  getCodeSlotAt,
  getCodeSlots,
  getInputIds,
  getInputNativeAttributes,
  getNextCode,
  getNextCodePosition,
  isCodeComplete,
  showsInputError,
  type CodeInputOptions,
} from "@nexa-ui/core";
import {
  Fragment,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type Ref,
} from "react";
import { FieldShell, type FieldProps } from "../listbox/listbox";
import { mergeRefs } from "../utils/merge-refs";
import { useControllableState } from "../utils/use-controllable-state";

type NativeProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  | "value"
  | "defaultValue"
  | "size"
  | "type"
  | "prefix"
  | "disabled"
  | "readOnly"
  | "required"
  | "maxLength"
  | "minLength"
>;

export interface CodeInputProps extends NativeProps, CodeInputOptions, FieldProps {
  /** Controlled value. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** All boxes are filled. A good moment to check the code. */
  onComplete?: (value: string) => void;
  /** Ref to the text field. */
  ref?: Ref<HTMLInputElement>;
}

/**
 * A box per character, for a code from an SMS or an app.
 *
 *   <CodeInput label="Code" length={6} onComplete={(code) => verify(code)} />
 *
 * `ref` and unknown props go to the one real text field over the boxes.
 */
export function CodeInput({
  length,
  type,
  variant,
  size,
  mask,
  uppercase,
  groupSize,
  attached,
  disabled,
  readOnly,
  required,
  invalid,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onComplete,
  label,
  helperText,
  errorText,
  className,
  id,
  onChange,
  onKeyDown,
  onFocus,
  onBlur,
  onClick,
  "aria-describedby": ariaDescribedBy,
  ref,
  ...rest
}: CodeInputProps) {
  const options: CodeInputOptions = {
    length,
    type,
    variant,
    size,
    mask,
    uppercase,
    groupSize,
    attached,
    disabled,
    readOnly,
    required,
    invalid,
  };
  const [rawCode, setCode] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const code = cleanCode(rawCode, options);
  /** Where the cursor is; null without focus. A new object each time, so the effect below always runs. */
  const [cursor, setCursor] = useState<{ at: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMemo(() => mergeRefs(inputRef, ref), [ref]);

  // Select the character in the active box, so typing replaces it.
  const [start, end] = getCodeSelection(code, cursor?.at ?? 0, options);
  useLayoutEffect(() => {
    if (cursor && document.activeElement === inputRef.current)
      inputRef.current?.setSelectionRange(start, end);
  }, [cursor, start, end]);

  const ids = getInputIds(useId());
  if (id) ids.input = id;
  const parts = { helperText: helperText != null, errorText: errorText != null };
  const native = getInputNativeAttributes(options, ids, parts);
  const slots = getCodeSlots(code, cursor?.at ?? null, options);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { value: text, selectionStart } = event.target;
    const { data, inputType } = event.nativeEvent as InputEvent;
    const next = getNextCode(code, text, data, options);
    const refused = next === code && text !== code && !!data;
    setCursor({
      at: refused
        ? (cursor?.at ?? 0)
        : getNextCodePosition(text, selectionStart ?? text.length, inputType, options),
    });
    if (next !== code) {
      setCode(next);
      if (isCodeComplete(next, options)) onComplete?.(next);
    }
    onChange?.(event);
  };
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const at = getCodeKeyPosition(event, Math.min(cursor?.at ?? 0, code.length), code);
    if (at === null) return;
    event.preventDefault();
    setCursor({ at });
  };
  const handleClick = (event: MouseEvent<HTMLInputElement>) => {
    onClick?.(event);
    // A click from a screen reader has no place: stay where we are.
    if (event.defaultPrevented || event.detail === 0) return;
    const boxes = event.currentTarget.parentElement!.querySelectorAll(".nexa-code-input__slot");
    setCursor({ at: Math.min(getCodeSlotAt(event.clientX, boxes), code.length) });
  };

  return (
    <FieldShell
      className={cx(getCodeInputClassName(options), className)}
      ids={ids}
      label={label}
      helperText={helperText}
      errorText={errorText}
      showError={showsInputError(options, parts)}
      required={required}
      values={[]}
    >
      <div className="nexa-code-input__control">
        <input
          {...getCodeInputAttributes(options)}
          {...rest}
          {...native}
          ref={mergedRef}
          className="nexa-code-input__native"
          aria-describedby={cx(native["aria-describedby"], ariaDescribedBy) || undefined}
          minLength={length ?? 6}
          value={code}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onClick={handleClick}
          onFocus={(event) => {
            onFocus?.(event);
            setCursor({ at: code.length });
          }}
          onBlur={(event) => {
            onBlur?.(event);
            setCursor(null);
          }}
        />
        {slots.map((slot) => (
          <Fragment key={slot.index}>
            {slot.separated && <span className="nexa-code-input__separator" aria-hidden="true" />}
            <span
              className="nexa-code-input__slot"
              aria-hidden="true"
              data-active={slot.active ? "" : undefined}
              data-filled={slot.text ? "" : undefined}
              data-first={slot.first ? "" : undefined}
              data-last={slot.last ? "" : undefined}
            >
              {slot.caret && !readOnly ? <span className="nexa-code-input__caret" /> : slot.text}
            </span>
          </Fragment>
        ))}
      </div>
    </FieldShell>
  );
}
