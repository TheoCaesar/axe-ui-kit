import {
  getGroupedInputOptions,
  COMBOBOX_CREATE_VALUE,
  LISTBOX_CHEVRON_ICON_PATH,
  LISTBOX_CLEAR_ICON_PATH,
  cx,
  getComboboxClassName,
  getComboboxInputAttributes,
  getComboboxItems,
  getComboboxKeyAction,
  getInitialOptionIndex,
  getNextOptionIndex,
  getSelectIds,
  isSelectClearVisible,
  isSelectLocked,
  layerStack,
  showsInputError,
  toggleListboxValue,
  type ComboboxFilter,
  type ComboboxOptions,
  type FloatingOptions,
  type ListboxOption,
} from "@nexa-ui/core";
import {
  use,
  useId,
  useMemo,
  useRef,
  useState,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from "react";
import {
  FieldShell,
  ListboxPopup,
  useListboxValues,
  type FieldProps,
  type ListboxValueProps,
  type RenderOption,
} from "../listbox/listbox";
import { InputGroupContext } from "../input-group/context";
import { PathIcon } from "../utils/icon";
import { mergeRefs } from "../utils/merge-refs";
import { useControllableState } from "../utils/use-controllable-state";

export type ComboboxProps<T extends ListboxOption = ListboxOption> = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue" | "multiple" | "prefix" | "size" | "name" | "disabled" | "readOnly" | "required"
> &
  Omit<ComboboxOptions, "multiple"> &
  FloatingOptions &
  FieldProps &
  ListboxValueProps & {
    /** The choices. Use `group` on an option to put it under a heading. */
    options: readonly T[];
    /** Content before the text, inside the box. */
    prefix?: ReactNode;
    /**
     * How typing filters: "contains" (default), "startsWith", your own test, or
     * `false` when the options are already filtered, e.g. by a server.
     */
    filter?: ComboboxFilter<T>;
    /** Show at most this many options. Use it for lists of thousands. */
    limit?: number;
    /** Called with the text while typing, and with "" when the search ends. Load options here. */
    onInputChange?: (text: string) => void;
    /** With `creatable`: called with the new text, before it becomes the value. */
    onCreateOption?: (text: string) => void;
    /** Text of the "Create …" row. */
    createLabel?: (text: string) => string;
    /** Highlight the first match while typing, so Enter chooses it. Default: true. */
    autoHighlight?: boolean;
    /** Leave chosen options out of the list. */
    hideSelected?: boolean;
    /** Open the list on a click in the field. Default: true. */
    openOnClick?: boolean;
    maxSelected?: number;
    closeOnSelect?: boolean;
    matchTriggerWidth?: boolean;
    renderOption?: RenderOption<T>;
    emptyText?: ReactNode;
    loadingText?: ReactNode;
    clearLabel?: string;
    /** Accessible name of the chevron button. */
    toggleLabel?: string;
    /** Accessible name of the × on a chip. */
    removeLabel?: (label: string) => string;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    container?: HTMLElement | null;
    /** Ref to the text field. */
    ref?: Ref<HTMLInputElement>;
  };

/**
 * A text field that searches a list of options (autocomplete).
 *
 *   <Combobox label="Country" options={countries} value={country} onValueChange={setCountry} />
 *
 * `multiple` shows chosen options as chips. For options from a server pass
 * `filter={false}`, `loading`, and load in `onInputChange`.
 */
export function Combobox<T extends ListboxOption = ListboxOption>({
  variant,
  size,
  disabled,
  readOnly,
  required,
  invalid,
  loading,
  clearable,
  fullWidth,
  creatable,
  multiple,
  value: valueProp,
  defaultValue,
  onValueChange,
  options,
  prefix,
  label,
  helperText,
  errorText,
  name,
  filter,
  limit,
  onInputChange,
  onCreateOption,
  createLabel,
  autoHighlight = true,
  hideSelected,
  openOnClick = true,
  maxSelected,
  closeOnSelect,
  matchTriggerWidth,
  renderOption,
  emptyText = "No results",
  loadingText = "Loading…",
  clearLabel = "Clear",
  toggleLabel = "Show options",
  removeLabel = (text) => `Remove ${text}`,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  container,
  placement,
  offset,
  crossOffset,
  flip,
  shift,
  collisionPadding,
  strategy,
  className,
  id,
  placeholder,
  onKeyDown,
  onClick,
  onBlur,
  onChange,
  ref,
  ...rest
}: ComboboxProps<T>) {
  const group = use(InputGroupContext);
  const field: ComboboxOptions = getGroupedInputOptions(
    {
      variant,
      size,
      disabled,
      readOnly,
      required,
      invalid,
      loading,
      clearable,
      fullWidth,
      multiple,
      creatable,
    },
    group?.options,
  );
  const locked = isSelectLocked(field);
  const [values, setValues] = useListboxValues({
    multiple,
    value: valueProp,
    defaultValue,
    onValueChange,
  } as ListboxValueProps);
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  /** What the user is typing; null when not searching. */
  const [query, setQuery] = useState<string | null>(null);
  /** The highlighted row; null picks one by itself (see below). */
  const [wantedIndex, setActiveIndex] = useState<number | null>(null);
  /** Labels of chosen options, for when a server search no longer returns them. */
  const [knownLabels, setKnownLabels] = useState<Record<string, string>>({});
  const inputRef = useRef<HTMLInputElement>(null);
  const controlRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMemo(() => mergeRefs(inputRef, ref), [ref]);

  const baseId = useId();
  const ids = getSelectIds(baseId);
  // The label of an InputGroup belongs to the field that has no name of its own.
  const named =
    group && label == null && !id && !rest["aria-label"] && !rest["aria-labelledby"] ? group : null;
  if (id ?? named?.id) ids.input = (id ?? named?.id)!;
  const parts = { helperText: helperText != null, errorText: errorText != null };

  const labelOf = (value: string) =>
    options.find((option) => option.value === value)?.label ?? knownLabels[value] ?? value;
  const chosenText = !multiple && values[0] !== undefined ? labelOf(values[0]) : "";
  const text = query ?? chosenText;

  const items = getComboboxItems({
    options,
    query: query ?? "",
    filter,
    limit,
    values,
    hideSelected,
    creatable,
    createLabel,
  });
  const automatic = query && autoHighlight ? getInitialOptionIndex(items, [], "first") : -1;
  const activeIndex = wantedIndex === null ? automatic : Math.min(wantedIndex, items.length - 1);

  const endSearch = () => {
    if (query) onInputChange?.("");
    setQuery(null);
    setActiveIndex(null);
  };
  const openList = (focus: "selected" | "last" = "selected") => {
    if (locked) return;
    const start = focus === "last" || values.length > 0 ? getInitialOptionIndex(items, values, focus) : null;
    setActiveIndex(start);
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    endSearch();
  };
  const choose = (index: number) => {
    const option = items[index];
    if (!option || option.disabled) return;
    const created = option.value === COMBOBOX_CREATE_VALUE;
    const next = created ? { value: text.trim(), label: text.trim() } : option;
    if (created) onCreateOption?.(next.value);
    setKnownLabels((known) => ({ ...known, [next.value]: next.label }));
    setValues(toggleListboxValue(values, next.value, { multiple, max: maxSelected }));
    endSearch();
    if (closeOnSelect ?? !multiple) setOpen(false);
    else if (!query) setActiveIndex(index);
  };
  const clear = () => {
    setValues([]);
    endSearch();
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || locked) return;
    const action = getComboboxKeyAction(
      {
        key: event.key,
        altKey: event.altKey,
        ctrlKey: event.ctrlKey,
        metaKey: event.metaKey,
        isComposing: event.nativeEvent.isComposing,
      },
      { open, activeIndex, text, multiple: !!multiple, hasValue: values.length > 0, clearable: !!clearable },
    );
    if (!action) return;
    if (action.type === "leave") {
      // Right now, not after the update: a dialog around it handles this same key press.
      layerStack.remove(baseId);
      close();
      return;
    }
    event.preventDefault();
    if (action.type === "open") openList(action.focus);
    else if (action.type === "move") setActiveIndex(getNextOptionIndex(items, activeIndex, action.move));
    else if (action.type === "choose") choose(activeIndex);
    else if (action.type === "removeLast") setValues(values.slice(0, -1));
    else clear();
  };

  /** Runs for buttons inside the box: keeps focus in the text field. */
  const keepFocus = (event: MouseEvent) => {
    if (event.target === inputRef.current) return;
    event.preventDefault();
    if (!disabled) inputRef.current?.focus();
  };

  return (
    <FieldShell
      className={cx(getComboboxClassName(field), className)}
      ids={ids}
      label={label}
      helperText={helperText}
      errorText={errorText}
      showError={showsInputError(field, parts)}
      required={required}
      disabled={field.disabled}
      name={name}
      values={values}
    >
      <div className="nexa-input__control" ref={controlRef} onMouseDown={keepFocus}>
        {prefix != null && <span className="nexa-input__prefix">{prefix}</span>}
        <div className="nexa-combobox__values">
          {multiple &&
            values.map((value) => (
              <span key={value} className="nexa-combobox__chip">
                <span className="nexa-combobox__chip-label">{labelOf(value)}</span>
                {!locked && (
                  <button
                    type="button"
                    // Not in the Tab order: Backspace removes chips from the keyboard.
                    tabIndex={-1}
                    className="nexa-combobox__chip-remove"
                    aria-label={removeLabel(labelOf(value))}
                    onClick={() => setValues(values.filter((v) => v !== value))}
                  >
                    <PathIcon d={LISTBOX_CLEAR_ICON_PATH} />
                  </button>
                )}
              </span>
            ))}
          <input
            type="text"
            {...rest}
            {...getComboboxInputAttributes(field, baseId, ids, { open, activeIndex }, parts)}
            {...(named?.describedBy && { "aria-describedby": named.describedBy })}
            ref={mergedRef}
            className="nexa-input__native"
            placeholder={multiple && values.length > 0 ? undefined : placeholder}
            value={text}
            onChange={(event) => {
              onChange?.(event);
              const typed = event.target.value;
              setQuery(typed);
              setActiveIndex(null);
              setOpen(true);
              onInputChange?.(typed);
              // Deleting all the text also removes the value.
              if (!multiple && typed === "") setValues([]);
            }}
            onKeyDown={handleKeyDown}
            onClick={(event) => {
              onClick?.(event);
              if (event.defaultPrevented || locked) return;
              const input = event.currentTarget;
              // Select the chosen text, so typing replaces it.
              if (query === null && !open && input.selectionStart === input.selectionEnd) input.select();
              if (openOnClick && !open) openList();
            }}
            onBlur={(event) => {
              onBlur?.(event);
              // Switching to another window also blurs, but the element stays active.
              if (document.activeElement !== event.currentTarget) close();
            }}
          />
        </div>
        {loading && <span className="nexa-input__spinner" aria-hidden="true" />}
        {isSelectClearVisible(field, values) && (
          <button type="button" className="nexa-select__clear" aria-label={clearLabel} onClick={clear}>
            <PathIcon d={LISTBOX_CLEAR_ICON_PATH} />
          </button>
        )}
        <button
          type="button"
          tabIndex={-1}
          className="nexa-select__chevron"
          aria-label={toggleLabel}
          aria-expanded={open}
          disabled={locked}
          data-state={open ? "open" : "closed"}
          onClick={() => (open ? close() : openList())}
        >
          <PathIcon d={LISTBOX_CHEVRON_ICON_PATH} />
        </button>
      </div>
      {open && (
        <ListboxPopup<T | ListboxOption>
          baseId={baseId}
          anchorRef={controlRef}
          options={items}
          values={values}
          activeIndex={activeIndex}
          multiple={multiple}
          size={field.size}
          matchTriggerWidth={matchTriggerWidth}
          status={loading ? loadingText : items.length === 0 ? emptyText : null}
          query={query ?? ""}
          renderOption={
            renderOption &&
            ((option, state) =>
              option.value === COMBOBOX_CREATE_VALUE ? option.label : renderOption(option as T, state))
          }
          labelledBy={label != null ? ids.label : rest["aria-labelledby"]}
          label={rest["aria-label"]}
          container={container}
          onActiveChange={setActiveIndex}
          onChoose={choose}
          onClose={close}
          placement={placement}
          offset={offset}
          crossOffset={crossOffset}
          flip={flip}
          shift={shift}
          collisionPadding={collisionPadding}
          strategy={strategy}
        />
      )}
    </FieldShell>
  );
}
