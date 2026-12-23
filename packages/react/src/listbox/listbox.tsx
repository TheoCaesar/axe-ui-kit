/** Shared by Select and Combobox. Internal: not exported from the package. */
import {
  LISTBOX_CHECK_ICON_PATH,
  LISTBOX_CLASS,
  getListboxAttributes,
  getListboxClassName,
  getOptionAttributes,
  getOptionId,
  groupOptions,
  openLayer,
  scrollOptionIntoView,
  splitMatch,
  toListboxValues,
  type FloatingOptions,
  type InputIds,
  type ListboxOption,
  type ListboxSize,
} from "@nexa-ui/core";
import { useCallback, useLayoutEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { PathIcon } from "../utils/icon";
import { useControllableState } from "../utils/use-controllable-state";
import { useFloating } from "../utils/use-floating";
import { useLatest } from "../utils/use-latest";

/** `value` is one string, or a list with `multiple`; the types follow along. */
export type ListboxValueProps =
  | {
      multiple?: false;
      /** Controlled value; null means nothing is chosen. */
      value?: string | null;
      defaultValue?: string | null;
      onValueChange?: (value: string | null) => void;
    }
  | {
      multiple: true;
      value?: readonly string[];
      defaultValue?: readonly string[];
      onValueChange?: (value: string[]) => void;
    };

/** The chosen values as a list, whatever the mode. */
export function useListboxValues(props: ListboxValueProps) {
  const { multiple, value, defaultValue, onValueChange } = props;
  return useControllableState<readonly string[]>({
    value: useMemo(() => (value === undefined ? undefined : toListboxValues(value)), [value]),
    defaultValue: toListboxValues(defaultValue),
    onChange: (next) => {
      if (multiple) (onValueChange as ((value: string[]) => void) | undefined)?.([...next]);
      else (onValueChange as ((value: string | null) => void) | undefined)?.(next[0] ?? null);
    },
  });
}

/** Draws an option; `state` tells how it is shown right now. */
export type RenderOption<T> = (option: T, state: { selected: boolean; active: boolean }) => ReactNode;

export interface ListboxPopupProps<T extends ListboxOption> extends FloatingOptions {
  baseId: string;
  anchorRef: RefObject<HTMLElement | null>;
  options: readonly T[];
  values: readonly string[];
  activeIndex: number;
  multiple?: boolean;
  size?: ListboxSize;
  matchTriggerWidth?: boolean;
  /** Shown instead of options, e.g. "No results" or "Loading…". */
  status?: ReactNode;
  /** Text to highlight in the labels. */
  query?: string;
  renderOption?: RenderOption<T>;
  labelledBy?: string;
  label?: string;
  container?: HTMLElement | null;
  /** The mouse moved over an option. */
  onActiveChange: (index: number) => void;
  onChoose: (index: number) => void;
  onClose: () => void;
}

/** The open list, rendered into document.body. */
export function ListboxPopup<T extends ListboxOption>({ container, ...props }: ListboxPopupProps<T>) {
  if (typeof document === "undefined") return null;
  return createPortal(<Panel {...props} />, container ?? document.body);
}

function Panel<T extends ListboxOption>({
  baseId,
  anchorRef,
  options,
  values,
  activeIndex,
  multiple,
  size,
  matchTriggerWidth,
  status,
  query = "",
  renderOption,
  labelledBy,
  label,
  onActiveChange,
  onChoose,
  onClose,
  placement = "bottom-start",
  offset = 4,
  ...floating
}: Omit<ListboxPopupProps<T>, "container">) {
  const panelRef = useRef<HTMLDivElement>(null);
  const byPointer = useRef(false);
  const latest = useLatest({ onClose, activeIndex });

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    return openLayer(document, {
      id: baseId,
      element: panel,
      getInsideElements: () => [anchorRef.current],
      onEscape: () => latest.current.onClose(),
      onOutsidePress: () => latest.current.onClose(),
    });
  }, [baseId, anchorRef, latest]);

  const showOption = useCallback(
    (index: number) => {
      const option = document.getElementById(getOptionId(baseId, index));
      if (option && panelRef.current) scrollOptionIntoView(panelRef.current, option);
    },
    [baseId],
  );

  useFloating({
    getReference: useCallback(() => anchorRef.current, [anchorRef]),
    floatingRef: panelRef,
    // Positioning can make the panel lower, which would hide the option again.
    onFirstPosition: useCallback(() => showOption(latest.current.activeIndex), [showOption, latest]),
    placement,
    offset,
    ...floating,
  });

  // Keep the highlighted option visible, but don't scroll under the mouse.
  useLayoutEffect(() => {
    if (!byPointer.current) showOption(activeIndex);
    byPointer.current = false;
  }, [showOption, activeIndex]);

  const renderRow = (option: T, index: number) => {
    const state = { selected: values.includes(option.value), active: index === activeIndex };
    return (
      <div
        key={option.value}
        {...getOptionAttributes(baseId, index, { ...state, disabled: option.disabled })}
        className={`${LISTBOX_CLASS}__option`}
        onPointerMove={(event) => {
          // Scrolling with the keyboard moves options under a mouse that stands still.
          const still = event.movementX === 0 && event.movementY === 0;
          if (still || option.disabled || state.active) return;
          byPointer.current = true;
          onActiveChange(index);
        }}
        onClick={() => onChoose(index)}
      >
        <span className={`${LISTBOX_CLASS}__option-text`}>
          {renderOption ? renderOption(option, state) : <OptionText option={option} query={query} />}
        </span>
        {state.selected && (
          <span className={`${LISTBOX_CLASS}__check`} aria-hidden="true">
            <PathIcon d={LISTBOX_CHECK_ICON_PATH} />
          </span>
        )}
      </div>
    );
  };

  return (
    <div
      ref={panelRef}
      className={getListboxClassName({ size, matchTriggerWidth })}
      // Focus stays in the field.
      onMouseDown={(event) => event.preventDefault()}
    >
      <div
        {...getListboxAttributes(baseId, { multiple, labelledBy })}
        className={`${LISTBOX_CLASS}__list`}
        aria-label={labelledBy ? undefined : label}
      >
        {groupOptions(options).map((group, i) => {
          const rows = group.items.map(({ option, index }) => renderRow(option, index));
          const labelId = `${baseId}-group-${i}`;
          return (
            <div
              key={group.label ?? ""}
              className={`${LISTBOX_CLASS}__group`}
              role={group.label === undefined ? "presentation" : "group"}
              aria-labelledby={group.label === undefined ? undefined : labelId}
            >
              {group.label !== undefined && (
                <div className={`${LISTBOX_CLASS}__group-label`} id={labelId} role="presentation">
                  {group.label}
                </div>
              )}
              {rows}
            </div>
          );
        })}
      </div>
      <div className={`${LISTBOX_CLASS}__status`} role="status">
        {status}
      </div>
    </div>
  );
}

function OptionText({ option, query }: { option: ListboxOption; query: string }) {
  return (
    <>
      {splitMatch(option.label, query).map((part, i) =>
        part.match ? (
          <mark key={i} className={`${LISTBOX_CLASS}__match`}>
            {part.text}
          </mark>
        ) : (
          part.text
        ),
      )}
      {option.description && (
        <span className={`${LISTBOX_CLASS}__option-description`}>{option.description}</span>
      )}
    </>
  );
}

export interface FieldProps {
  label?: ReactNode;
  helperText?: ReactNode;
  /** Shown instead of the helper text while `invalid` is true. */
  errorText?: ReactNode;
  /** Name for forms. One hidden input is rendered per chosen value. */
  name?: string;
}

/** Label, helper or error text, and the hidden inputs around the control. */
export function FieldShell({
  className,
  ids,
  label,
  onLabelClick,
  helperText,
  errorText,
  showError,
  required,
  disabled,
  name,
  values,
  children,
}: FieldProps & {
  className: string;
  ids: InputIds;
  /** For fields that aren't a native control, which a <label> can't focus. */
  onLabelClick?: () => void;
  showError: boolean;
  required?: boolean;
  disabled?: boolean;
  values: readonly string[];
  children: ReactNode;
}) {
  const labelContent = (
    <>
      {label}
      {required && (
        <span className="nexa-input__required" aria-hidden="true">
          *
        </span>
      )}
    </>
  );
  return (
    <div className={className}>
      {label != null &&
        (onLabelClick ? (
          <span className="nexa-input__label" id={ids.label} onClick={onLabelClick}>
            {labelContent}
          </span>
        ) : (
          <label className="nexa-input__label" id={ids.label} htmlFor={ids.input}>
            {labelContent}
          </label>
        ))}
      {children}
      {(showError || helperText != null) && (
        <div className="nexa-input__footer">
          {showError ? (
            <p className="nexa-input__error" id={ids.error}>
              {errorText}
            </p>
          ) : (
            <p className="nexa-input__helper" id={ids.helper}>
              {helperText}
            </p>
          )}
        </div>
      )}
      {name &&
        values.map((value) => (
          <input key={value} type="hidden" name={name} value={value} disabled={disabled} />
        ))}
    </div>
  );
}
