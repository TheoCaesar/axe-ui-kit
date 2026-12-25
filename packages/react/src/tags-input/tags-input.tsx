import {
  LISTBOX_CLEAR_ICON_PATH,
  TAGS_INPUT_LABELS,
  addTags,
  cx,
  getInputIds,
  getInputNativeAttributes,
  getTagFocusAfterRemove,
  getTagRejectionText,
  getTagsCountText,
  getTagsInputClassName,
  getTagsInputKeyAction,
  hasTagDelimiter,
  removeTag,
  resolveOptions,
  showsInputError,
  splitTags,
  type RejectedTag,
  type TagsInputLabels,
  type TagsInputOptions,
  type TagsInputRules,
} from "@nexa-ui/core";
import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from "react";
import type { FieldProps } from "../listbox/listbox";
import { PathIcon } from "../utils/icon";
import { mergeRefs } from "../utils/merge-refs";
import { useControllableState } from "../utils/use-controllable-state";

type NativeProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue" | "onChange" | "size" | "max" | "prefix" | "disabled" | "readOnly" | "required"
>;

export interface TagsInputProps extends NativeProps, TagsInputOptions, TagsInputRules, FieldProps {
  /** Controlled value. */
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (value: readonly string[]) => void;
  /** Tags that were refused, and why. A text for it is shown by itself. */
  onReject?: (rejected: RejectedTag[]) => void;
  /** Make a tag of what is typed when leaving the field. Off: the text stays. */
  addOnBlur?: boolean;
  /** Content before the tags, inside the box. */
  prefix?: ReactNode;
  /** Replace texts, e.g. to translate them. */
  labels?: Partial<TagsInputLabels>;
  /** Ref to the text field. */
  ref?: Ref<HTMLInputElement>;
}

const NO_TAGS: readonly string[] = [];

/**
 * A field for a list of words: each one becomes a tag.
 *
 *   <TagsInput label="Skills" value={skills} onValueChange={setSkills} max={5} />
 *
 * `ref` and unknown props go to the text field.
 */
export function TagsInput({
  variant,
  size,
  disabled,
  readOnly,
  required,
  invalid,
  fullWidth,
  clearable,
  tagsPosition = "inside",
  max,
  delimiters,
  allowDuplicates,
  validate,
  transform,
  value: valueProp,
  defaultValue = NO_TAGS,
  onValueChange,
  onReject,
  addOnBlur = false,
  label,
  helperText,
  errorText,
  name,
  prefix,
  labels,
  placeholder,
  className,
  id,
  onBlur,
  onPaste,
  "aria-describedby": ariaDescribedBy,
  ref,
  ...rest
}: TagsInputProps) {
  const rules: TagsInputRules = { max, delimiters, allowDuplicates, validate, transform };
  const texts = resolveOptions(TAGS_INPUT_LABELS, labels);
  const locked = !!disabled || !!readOnly;
  const [tags, setTags] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const [text, setText] = useState("");
  /** Why the last tag was refused. */
  const [refusal, setRefusal] = useState("");
  const [status, setStatus] = useState("");

  const options: TagsInputOptions = {
    variant,
    size,
    disabled,
    readOnly,
    required,
    invalid: invalid || !!refusal,
    fullWidth,
    clearable,
    tagsPosition,
  };
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMemo(() => mergeRefs(inputRef, ref), [ref]);
  const itemsRef = useRef<HTMLDivElement>(null);

  const error = refusal || errorText;
  const countText = getTagsCountText(tags.length, max);
  const ids = getInputIds(useId());
  if (id) ids.input = id;
  const parts = { helperText: helperText != null, errorText: error != null, count: countText !== null };
  const native = getInputNativeAttributes(options, ids, parts);
  const showError = showsInputError(options, parts);

  const focusAt = (index: number) => {
    const buttons = itemsRef.current?.querySelectorAll<HTMLElement>(".nexa-tags-input__remove");
    (index === -1 ? inputRef.current : buttons?.[index])?.focus();
  };
  // The × that gets focus after a removal is only there after rendering.
  const nextFocus = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (nextFocus.current === null) return;
    const index = nextFocus.current;
    nextFocus.current = null;
    focusAt(index);
  });

  const add = (words: string) => {
    const result = addTags(tags, words, rules);
    setTags(result.tags);
    // One refused word stays, so it can be corrected.
    setText(result.rejected.length === 1 ? result.rejected[0]!.tag : "");
    setRefusal(getTagRejectionText(result.rejected, texts));
    if (result.added.length) setStatus(texts.added(result.added.join(", ")));
    if (result.rejected.length) onReject?.(result.rejected);
  };
  const remove = (index: number) => {
    if (locked) return;
    const next = removeTag(tags, index);
    nextFocus.current = getTagFocusAfterRemove(index, next.length);
    setTags(next);
    setRefusal("");
    setStatus(texts.removed(tags[index]!));
  };
  const clear = () => {
    setStatus(texts.removed(tags.join(", ")));
    setTags([]);
    setRefusal("");
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    // While choosing a word in Japanese or Chinese, Enter belongs to the keyboard.
    if (event.defaultPrevented || locked || event.nativeEvent.isComposing) return;
    const index = Number((event.target as HTMLElement).dataset.index ?? -1);
    const action = getTagsInputKeyAction(event, {
      index,
      count: tags.length,
      text,
      atStart: inputRef.current?.selectionStart === 0 && inputRef.current.selectionEnd === 0,
      rtl: getComputedStyle(event.currentTarget).direction === "rtl",
    });
    if (!action) return;
    event.preventDefault();
    if (action.type === "add") add(text);
    else if (action.type === "remove") remove(index);
    else focusAt(action.index);
  };
  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    onPaste?.(event);
    const pasted = event.clipboardData.getData("text");
    if (event.defaultPrevented || locked || splitTags(pasted, delimiters).length < 2) return;
    event.preventDefault();
    add(text + pasted);
  };
  const handleControlClick = (event: MouseEvent<HTMLElement>) => {
    if (!(event.target as HTMLElement).closest("button, input")) inputRef.current?.focus();
  };

  const below = tagsPosition === "below";
  const tagList = tags.map((tag, index) => (
    // The same tag can be there twice.
    <span className="nexa-tags-input__tag" key={`${tag}-${index}`}>
      <span className="nexa-tags-input__tag-label">{tag}</span>
      {!readOnly && (
        <button
          type="button"
          className="nexa-tags-input__remove"
          tabIndex={-1}
          data-index={index}
          aria-label={`${texts.remove} ${tag}`}
          disabled={disabled}
          onClick={() => remove(index)}
        >
          <PathIcon d={LISTBOX_CLEAR_ICON_PATH} />
        </button>
      )}
    </span>
  ));
  const textField = (
    <input
      autoComplete="off"
      {...rest}
      {...native}
      type="text"
      ref={mergedRef}
      className="nexa-input__native"
      // Only the browser's own check needs a text here; with tags it is fine to be empty.
      required={required && tags.length === 0}
      aria-describedby={cx(native["aria-describedby"], ariaDescribedBy) || undefined}
      placeholder={tags.length === 0 || tagsPosition === "below" ? placeholder : undefined}
      value={text}
      onChange={(event) => {
        const next = event.target.value;
        if (hasTagDelimiter(next, delimiters)) add(next);
        else {
          setText(next);
          setRefusal("");
        }
      }}
      onPaste={handlePaste}
      onBlur={(event) => {
        onBlur?.(event);
        if (addOnBlur && text.trim() && document.activeElement !== event.currentTarget) add(text);
      }}
    />
  );

  return (
    <div className={cx(getTagsInputClassName(options), className)} ref={itemsRef}>
      {label != null && (
        <label className="nexa-input__label" id={ids.label} htmlFor={ids.input}>
          {label}
          {required && (
            <span className="nexa-input__required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <div className="nexa-input__control" onClick={handleControlClick}>
        {prefix != null && <span className="nexa-input__prefix">{prefix}</span>}
        <div className="nexa-tags-input__items" onKeyDown={handleKeyDown}>
          {!below && tagList}
          {textField}
        </div>
        {clearable && !locked && tags.length > 0 && (
          <button type="button" className="nexa-tags-input__clear" aria-label={texts.clear} onClick={clear}>
            <PathIcon d={LISTBOX_CLEAR_ICON_PATH} />
          </button>
        )}
      </div>
      {below && tags.length > 0 && (
        <div className="nexa-tags-input__items" onKeyDown={handleKeyDown}>
          {tagList}
        </div>
      )}
      {(showError || helperText != null || countText !== null) && (
        <div className="nexa-input__footer">
          {showError ? (
            <p className="nexa-input__error" id={ids.error}>
              {error}
            </p>
          ) : (
            helperText != null && (
              <p className="nexa-input__helper" id={ids.helper}>
                {helperText}
              </p>
            )
          )}
          {countText !== null && (
            <span className="nexa-input__count" id={ids.count}>
              {countText}
            </span>
          )}
        </div>
      )}
      <span className="nexa-tags-input__status" role="status">
        {refusal || status}
      </span>
      {name &&
        tags.map((tag, index) => (
          <input key={index} type="hidden" name={name} value={tag} disabled={disabled} />
        ))}
    </div>
  );
}
