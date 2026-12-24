import {
  CLOSE_ICON_PATH,
  COPY_ICON_PATHS,
  INLINE_EDIT_CLASS,
  INLINE_EDIT_ICON_PATH,
  INLINE_EDIT_LABELS,
  VISUALLY_HIDDEN_CLASS,
  cx,
  getInlineEditAction,
  getInlineEditClassName,
  type InlineEditLabels,
  type InlineEditOptions,
} from "@nexa-ui/core";
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type PointerEvent,
  type Ref,
  type RefObject,
} from "react";
import { Button } from "../button/button";
import { PathIcon } from "../utils/icon";
import { useControllableState } from "../utils/use-controllable-state";

export interface InlineEditProps
  extends InlineEditOptions, Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "children"> {
  value?: string;
  defaultValue?: string;
  /** Called with the new text when it is saved. */
  onValueChange?: (value: string) => void;
  /** What it is, for screen readers: "Project name". */
  label: string;
  /** Shown while it is empty. */
  placeholder?: string;
  /** Return a text to say what is wrong with the value; it is then not saved. */
  validate?: (value: string) => string | null | undefined;
  /** Saves when somebody clicks somewhere else. Otherwise that cancels. */
  saveOnBlur?: boolean;
  disabled?: boolean;
  /** For in a form. */
  name?: string;
  labels?: Partial<InlineEditLabels>;
  onEditingChange?: (editing: boolean) => void;
  ref?: Ref<HTMLDivElement>;
}

/** Keeps the focus in the field while a button is pressed, or it would save before "Cancel" is heard. */
const keepFocus = (event: PointerEvent) => event.preventDefault();

/** Text that turns into a field when you press it. */
export function InlineEdit({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  label,
  placeholder = "Empty",
  validate,
  saveOnBlur = true,
  disabled = false,
  name,
  labels,
  onEditingChange,
  size,
  multiline = false,
  buttons = true,
  fullWidth,
  className,
  ...rest
}: InlineEditProps) {
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const viewRef = useRef<HTMLButtonElement>(null);
  const fieldRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const returnFocus = useRef(false);
  const errorId = useId();
  const editing = draft !== null;
  const texts = { ...INLINE_EDIT_LABELS, ...labels };

  useLayoutEffect(() => {
    if (editing) {
      fieldRef.current?.focus();
      fieldRef.current?.select();
    } else if (returnFocus.current) viewRef.current?.focus();
    returnFocus.current = false;
  }, [editing]);

  const stop = (focus: boolean) => {
    returnFocus.current = focus;
    setDraft(null);
    setError(null);
    onEditingChange?.(false);
  };
  const save = (focus: boolean) => {
    if (draft === null) return;
    const problem = validate?.(draft) || null;
    setError(problem);
    if (problem) return;
    setValue(draft);
    stop(focus);
  };

  const field = {
    className: `${INLINE_EDIT_CLASS}__field`,
    value: draft ?? "",
    "aria-label": label,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
    onChange: (event: { target: { value: string } }) => {
      setDraft(event.target.value);
      setError(null);
    },
    onBlur: () => {
      if (saveOnBlur) save(false);
      else stop(false);
    },
  };

  return (
    <div
      {...rest}
      className={cx(getInlineEditClassName({ size, multiline, buttons, fullWidth }), className)}
      data-editing={editing ? "" : undefined}
      onKeyDown={(event) => {
        rest.onKeyDown?.(event);
        if (event.target !== fieldRef.current) return;
        const { key, ctrlKey, metaKey, nativeEvent } = event;
        const action = getInlineEditAction(
          { key, ctrlKey, metaKey, isComposing: nativeEvent.isComposing },
          multiline,
        );
        if (!action) return;
        // Not also the "Save" of the form, or the Escape of a dialog around it.
        event.preventDefault();
        event.stopPropagation();
        if (action === "save") save(true);
        else stop(true);
      }}
    >
      {name && <input type="hidden" name={name} value={value} />}
      {editing ? (
        <div className={`${INLINE_EDIT_CLASS}__editor`}>
          {multiline ? (
            <textarea {...field} ref={fieldRef as RefObject<HTMLTextAreaElement | null>} rows={3} />
          ) : (
            <input {...field} ref={fieldRef as RefObject<HTMLInputElement | null>} type="text" />
          )}
          {buttons && (
            <div className={`${INLINE_EDIT_CLASS}__buttons`}>
              <Button
                size="sm"
                iconOnly
                aria-label={texts.save}
                onPointerDown={keepFocus}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => save(true)}
              >
                <PathIcon d={COPY_ICON_PATHS.copied} />
              </Button>
              <Button
                size="sm"
                iconOnly
                variant="secondary"
                aria-label={texts.cancel}
                onPointerDown={keepFocus}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => stop(true)}
              >
                <PathIcon d={CLOSE_ICON_PATH} />
              </Button>
            </div>
          )}
        </div>
      ) : (
        <button
          ref={viewRef}
          type="button"
          className={`${INLINE_EDIT_CLASS}__view`}
          disabled={disabled}
          onClick={() => {
            setDraft(value);
            onEditingChange?.(true);
          }}
        >
          <span className={VISUALLY_HIDDEN_CLASS}>{`${texts.edit} ${label}:`}</span>{" "}
          <span className={`${INLINE_EDIT_CLASS}__value`} data-empty={value ? undefined : ""}>
            {value || placeholder}
          </span>
          <PathIcon d={INLINE_EDIT_ICON_PATH} />
        </button>
      )}
      {error && (
        <p id={errorId} className={`${INLINE_EDIT_CLASS}__error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
