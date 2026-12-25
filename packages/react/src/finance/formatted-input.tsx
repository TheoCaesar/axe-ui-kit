import { cleanTyped, getFormattedCaret } from "@nexa-ui/core";
import { useLayoutEffect, useMemo, useRef } from "react";
import { Input, type InputProps } from "../input/input";
import { mergeRefs } from "../utils/merge-refs";

export interface FormattedInputProps extends Omit<InputProps, "value" | "defaultValue" | "onValueChange"> {
  /** Without spaces. */
  value: string;
  onValueChange: (value: string) => void;
  clean: (text: string) => string;
  format: (value: string) => string;
}

/** An Input that puts spaces in what you type, and keeps the cursor in its place. Internal. */
export function FormattedInput({
  value,
  onValueChange,
  clean,
  format,
  ref,
  onChange,
  ...rest
}: FormattedInputProps) {
  const input = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null);
  const merged = useMemo(() => mergeRefs(input, ref), [ref]);
  const shown = format(value);
  useLayoutEffect(() => {
    if (caret.current === null) return;
    input.current?.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  });
  return (
    <Input
      {...rest}
      ref={merged}
      value={shown}
      onChange={(event) => {
        const field = event.target;
        const deleting = (event.nativeEvent as InputEvent).inputType?.startsWith("delete") ?? false;
        const next = cleanTyped(field.value, shown, clean, deleting);
        const at = getFormattedCaret(
          field.value,
          field.selectionStart ?? field.value.length,
          format(next),
          deleting,
        );
        caret.current = at;
        // Nothing changes when only a space was removed, so React won't draw again. Then do it here.
        if (next === value) {
          field.value = shown;
          field.setSelectionRange(at, at);
          caret.current = null;
        } else onValueChange(next);
        onChange?.(event);
      }}
    />
  );
}
