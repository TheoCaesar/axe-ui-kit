import {
  getGroupedInputOptions,
  LISTBOX_CHEVRON_ICON_PATH,
  LISTBOX_CLEAR_ICON_PATH,
  createTypeahead,
  cx,
  getInitialOptionIndex,
  getNextOptionIndex,
  getSelectClassName,
  getSelectIds,
  getSelectKeyAction,
  getSelectText,
  getSelectTriggerAttributes,
  isSelectClearVisible,
  isSelectLocked,
  layerStack,
  showsInputError,
  sortByGroup,
  toggleListboxValue,
  type FloatingOptions,
  type ListboxOption,
  type SelectOptions,
} from "@nexa-ui/core";
import {
  use,
  useId,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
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
import { PathIcon } from "../utils/icon";
import { InputGroupContext } from "../input-group/context";
import { mergeRefs } from "../utils/merge-refs";
import { useControllableState } from "../utils/use-controllable-state";

export type SelectProps<T extends ListboxOption = ListboxOption> = Omit<
  HTMLAttributes<HTMLDivElement>,
  "defaultValue" | "prefix" | "children"
> &
  Omit<SelectOptions, "multiple"> &
  FloatingOptions &
  FieldProps &
  ListboxValueProps & {
    /** The choices. Use `group` on an option to put it under a heading. */
    options: readonly T[];
    placeholder?: ReactNode;
    /** Content before the text, inside the box. */
    prefix?: ReactNode;
    /** Draws an option in the list your own way. */
    renderOption?: RenderOption<T>;
    /** Draws the chosen options in the field your own way. */
    renderValue?: (selected: T[]) => ReactNode;
    /** With `multiple`: name at most this many in the field, then "& 2 more". */
    maxShown?: number;
    /** Text for the ones that aren't named, e.g. to translate it. Default: "& 2 more". */
    moreText?: (count: number) => string;
    /** With `multiple`: no more than this many can be chosen. */
    maxSelected?: number;
    /** Close the list after a choice. Default: true for one value, false with `multiple`. */
    closeOnSelect?: boolean;
    /** The list is as wide as the field. Default: true. */
    matchTriggerWidth?: boolean;
    /** Shown when there are no options. */
    emptyText?: ReactNode;
    loadingText?: ReactNode;
    /** Accessible name of the × button. */
    clearLabel?: string;
    /** Controlled open state. */
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Where to render the list. Default: document.body. */
    container?: HTMLElement | null;
    /** Ref to the focusable element. */
    ref?: Ref<HTMLDivElement>;
  };

/**
 * Pick one value, or several with `multiple`.
 *
 *   <Select label="Size" options={[{ value: "s", label: "Small" }, …]} value={size} onValueChange={setSize} />
 *
 * For long lists that need searching use <Combobox>. `ref` and unknown props go
 * to the focusable element.
 */
export function Select<T extends ListboxOption = ListboxOption>({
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
  value: valueProp,
  defaultValue,
  onValueChange,
  options,
  placeholder = "Select…",
  prefix,
  label,
  helperText,
  errorText,
  name,
  renderOption,
  renderValue,
  maxShown,
  maxSelected,
  closeOnSelect,
  matchTriggerWidth,
  emptyText = "No options",
  loadingText = "Loading…",
  clearLabel = "Clear",
  moreText,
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
  onKeyDown,
  onClick,
  onBlur,
  ref,
  ...rest
}: SelectProps<T>) {
  const group = use(InputGroupContext);
  const field: SelectOptions = getGroupedInputOptions(
    { variant, size, disabled, readOnly, required, invalid, loading, clearable, fullWidth, multiple },
    group?.options,
  );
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
  const [activeIndex, setActiveIndex] = useState(-1);
  const [typeahead] = useState(() => createTypeahead());
  const triggerRef = useRef<HTMLDivElement>(null);
  const controlRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMemo(() => mergeRefs(triggerRef, ref), [ref]);

  const baseId = useId();
  const ids = getSelectIds(baseId);
  if (id) ids.input = id;

  const items = useMemo(() => sortByGroup(options), [options]);
  const selected = values.flatMap((v) => items.find((option) => option.value === v) ?? []);
  const parts = { label: label != null, helperText: helperText != null, errorText: errorText != null };

  const openList = (focus?: "selected" | "first" | "last") => {
    if (isSelectLocked(field)) return;
    setActiveIndex(getInitialOptionIndex(items, values, focus));
    setOpen(true);
  };
  const close = () => setOpen(false);
  const choose = (index: number) => {
    const option = items[index];
    if (!option || option.disabled) return;
    setActiveIndex(index);
    setValues(toggleListboxValue(values, option.value, { multiple, max: maxSelected }));
    if (closeOnSelect ?? !multiple) close();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || isSelectLocked(field)) return;
    const action = getSelectKeyAction(event, { open, typing: typeahead.isTyping() });
    if (!action) return;
    if (action.type === "leave") {
      if (!multiple && activeIndex >= 0) choose(activeIndex);
      // Right now, not after the update: a dialog around it handles this same key press.
      layerStack.remove(baseId);
      close();
      return;
    }
    event.preventDefault();
    if (action.type === "open") openList(action.focus);
    else if (action.type === "choose") choose(activeIndex);
    else if (action.type === "move") setActiveIndex(getNextOptionIndex(items, activeIndex, action.move));
    else {
      const start = open ? activeIndex : getInitialOptionIndex(items, values);
      const found = typeahead.type(action.char, items, start);
      if (!open) openList();
      if (found !== -1) setActiveIndex(found);
    }
  };

  const text = getSelectText(
    selected.map((option) => option.label),
    maxShown,
    moreText,
  );
  return (
    <FieldShell
      className={cx(getSelectClassName(field), className)}
      ids={ids}
      label={label}
      onLabelClick={() => triggerRef.current?.focus()}
      helperText={helperText}
      errorText={errorText}
      showError={showsInputError(field, parts)}
      required={required}
      disabled={field.disabled}
      name={name}
      values={values}
    >
      <div className="nexa-input__control" ref={controlRef}>
        {prefix != null && <span className="nexa-input__prefix">{prefix}</span>}
        <div
          {...rest}
          {...getSelectTriggerAttributes(field, baseId, ids, { open, activeIndex }, parts)}
          {...(group &&
            !parts.label &&
            !rest["aria-label"] && { "aria-labelledby": rest["aria-labelledby"] ?? group.labelId })}
          ref={mergedRef}
          className="nexa-select__trigger"
          onKeyDown={handleKeyDown}
          onClick={(event) => {
            onClick?.(event);
            if (event.defaultPrevented) return;
            if (open) close();
            else openList();
          }}
          onBlur={(event) => {
            onBlur?.(event);
            // Switching to another window also blurs, but the element stays active.
            if (document.activeElement !== event.currentTarget) close();
          }}
        >
          {selected.length > 0 ? (
            <span className="nexa-select__value">{renderValue ? renderValue(selected) : text}</span>
          ) : (
            <span className="nexa-select__placeholder">{placeholder}</span>
          )}
        </div>
        {loading && <span className="nexa-input__spinner" aria-hidden="true" />}
        {isSelectClearVisible(field, values) && (
          <button
            type="button"
            className="nexa-select__clear"
            aria-label={clearLabel}
            onClick={() => {
              setValues([]);
              triggerRef.current?.focus();
            }}
          >
            <PathIcon d={LISTBOX_CLEAR_ICON_PATH} />
          </button>
        )}
        <span className="nexa-select__chevron" data-state={open ? "open" : "closed"} aria-hidden="true">
          <PathIcon d={LISTBOX_CHEVRON_ICON_PATH} />
        </span>
      </div>
      {open && (
        <ListboxPopup
          baseId={baseId}
          anchorRef={controlRef}
          options={items}
          values={values}
          activeIndex={activeIndex}
          multiple={multiple}
          size={field.size}
          matchTriggerWidth={matchTriggerWidth}
          status={loading ? loadingText : items.length === 0 ? emptyText : null}
          renderOption={renderOption}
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
