import {
  LISTBOX_CLEAR_ICON_PATH,
  TIME_PICKER_ICON_PATH,
  TIME_PICKER_LABELS,
  centerTimeOption,
  commitTimeText,
  cx,
  formatTime,
  getCurrentTime,
  getInputIds,
  getInputNativeAttributes,
  getTimeColumnKeyAction,
  getTimeColumns,
  getTimePickerClassName,
  getTimePlaceholder,
  getTimeScrollIndex,
  isTimeAllowed,
  opensDatePicker,
  resolveOptions,
  scrollOptionIntoView,
  showsInputError,
  type FloatingOptions,
  type ISOTime,
  type TimeColumn,
  type TimePickerLabels,
  type TimePickerOptions,
  type TimeRules,
} from "@nexa-ui/core";
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { FieldShell, type FieldProps } from "../listbox/listbox";
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from "../popover/popover";
import { PathIcon } from "../utils/icon";
import { useControllableState } from "../utils/use-controllable-state";

type NativeProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  | "value"
  | "defaultValue"
  | "onChange"
  | "size"
  | "min"
  | "max"
  | "step"
  | "prefix"
  | "type"
  | "disabled"
  | "readOnly"
  | "required"
>;

export interface TimePickerProps
  extends NativeProps, TimePickerOptions, TimeRules, FloatingOptions, FieldProps {
  /** Controlled value in 24 hours: "09:30", or "09:30:15" with seconds. Null means empty. */
  value?: ISOTime | null;
  defaultValue?: ISOTime | null;
  onValueChange?: (value: ISOTime | null) => void;
  /** Off: a time can only be picked, not typed. */
  typeable?: boolean;
  /** Also open the lists with a click on the field. Always on when it isn't typeable. */
  openOnClick?: boolean;
  /** Close after choosing. Default: only with `view="list"`. */
  closeOnSelect?: boolean;
  /** A button that chooses the time it is now. */
  showNow?: boolean;
  /** Content before the text, inside the box. */
  prefix?: ReactNode;
  /** Replace texts, e.g. to translate them. */
  labels?: Partial<TimePickerLabels>;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Where to render the lists. Default: document.body. */
  container?: HTMLElement | null;
  /** Ref to the text field. */
  ref?: Ref<HTMLInputElement>;
}

/**
 * A text field for a time, with lists to pick it from.
 *
 *   <TimePicker label="Start" value={time} onValueChange={setTime} step={5} />      "09:30"
 *   <TimePicker label="Appointment" view="list" min="09:00" max="17:00" />
 *
 * `ref` and unknown props go to the text field.
 */
export function TimePicker({
  variant,
  size,
  disabled,
  readOnly,
  required,
  invalid,
  clearable,
  fullWidth,
  min,
  max,
  step,
  showSeconds,
  view = "columns",
  hourCycle,
  locale,
  isTimeDisabled,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  typeable = true,
  openOnClick,
  closeOnSelect = view === "list",
  showNow = false,
  label,
  helperText,
  errorText,
  name,
  prefix,
  labels,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  container,
  placement = "bottom-start",
  offset = 4,
  crossOffset,
  flip,
  shift,
  collisionPadding,
  strategy,
  placeholder,
  className,
  id,
  onKeyDown,
  onClick,
  onBlur,
  ref,
  ...rest
}: TimePickerProps) {
  const options: TimePickerOptions = {
    variant,
    size,
    disabled,
    readOnly,
    required,
    invalid,
    clearable,
    fullWidth,
  };
  const rules: TimeRules = { min, max, step, showSeconds, view, hourCycle, locale, isTimeDisabled };
  const texts = resolveOptions(TIME_PICKER_LABELS, labels);
  const locked = !!disabled || !!readOnly;
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  /** What is being typed; null when not typing. */
  const [typed, setTyped] = useState<string | null>(null);
  /** Opened by a click in a field where one can type: leave the focus there. */
  const [keepFocus, setKeepFocus] = useState(false);
  const controlRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  /** Where focus goes back to; the clock button when null. */
  const openerRef = useRef<HTMLElement>(null);

  const ids = getInputIds(useId());
  if (id) ids.input = id;
  const parts = { helperText: helperText != null, errorText: errorText != null };
  const native = getInputNativeAttributes(options, ids, parts);
  const now = getCurrentTime(rules);

  const change = (next: ISOTime | null) => {
    setTyped(null);
    setValue(next);
  };
  /** Turns typed text into the value. False when it isn't an allowed time. */
  const commit = (): boolean => {
    if (typed === null) return true;
    const result = commitTimeText(typed, rules);
    if (result.ignore) return false;
    change(result.value);
    return true;
  };
  const show = (opener: HTMLElement | null, focusList = true) => {
    if (locked || open) return;
    openerRef.current = opener;
    setKeepFocus(!focusList);
    setOpen(true);
  };
  const choose = (time: ISOTime, close = closeOnSelect) => {
    change(time);
    if (close) setOpen(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || locked) return;
    if (opensDatePicker(event, typeable)) {
      event.preventDefault();
      commit();
      if (open) panelRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
      else show(event.currentTarget);
    } else if (event.key === "Enter" && typed !== null) {
      // First make it the value; the next Enter sends the form.
      event.preventDefault();
      commit();
    }
  };
  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    onBlur?.(event);
    // Switching to another window also blurs, but the element stays active.
    if (document.activeElement === event.currentTarget) return;
    // Not a time: back to what it was.
    if (!commit()) setTyped(null);
  };
  const leaveControl = (event: FocusEvent<HTMLElement>) => {
    const next = event.relatedTarget;
    if (event.currentTarget.contains(next) || document.activeElement === event.target) return;
    if (panelRef.current?.parentElement?.contains(next)) return;
    if (open && keepFocus) setOpen(false);
  };

  return (
    <FieldShell
      className={cx(getTimePickerClassName(options), className)}
      ids={ids}
      label={label}
      helperText={helperText}
      errorText={errorText}
      showError={showsInputError(options, parts)}
      required={required}
      disabled={disabled}
      name={name}
      values={value ? [value] : []}
    >
      <Popover
        open={open}
        onOpenChange={(next) => {
          if (next) show(null);
          else setOpen(false);
        }}
      >
        <PopoverAnchor ref={controlRef} className="nexa-input__control" onBlur={leaveControl}>
          {prefix != null && <span className="nexa-input__prefix">{prefix}</span>}
          <input
            autoComplete="off"
            {...rest}
            {...native}
            ref={ref}
            type="text"
            className="nexa-input__native"
            placeholder={placeholder ?? (typeable ? getTimePlaceholder(rules) : undefined)}
            readOnly={readOnly || !typeable}
            value={typed ?? formatTime(value, rules)}
            onChange={(event) => setTyped(event.target.value)}
            onKeyDown={handleKeyDown}
            onClick={(event) => {
              onClick?.(event);
              if (!event.defaultPrevented && (openOnClick || !typeable)) show(event.currentTarget, !typeable);
            }}
            onBlur={handleBlur}
          />
          {clearable && !locked && value !== null && (
            <button
              type="button"
              className="nexa-date-picker__clear"
              aria-label={texts.clear}
              onClick={() => {
                change(null);
                controlRef.current?.querySelector("input")?.focus();
              }}
            >
              <PathIcon d={LISTBOX_CLEAR_ICON_PATH} />
            </button>
          )}
          <PopoverTrigger asChild>
            <button
              type="button"
              className="nexa-date-picker__toggle"
              aria-label={texts.open}
              disabled={locked}
            >
              <PathIcon d={TIME_PICKER_ICON_PATH} />
            </button>
          </PopoverTrigger>
        </PopoverAnchor>
        <PopoverContent
          size="auto"
          modal
          className="nexa-time-picker__popover"
          aria-label={texts.open}
          autoFocus={!keepFocus}
          finalFocus={openerRef}
          insideRefs={[controlRef]}
          container={container}
          placement={placement}
          offset={offset}
          crossOffset={crossOffset}
          flip={flip}
          shift={shift}
          collisionPadding={collisionPadding}
          strategy={strategy}
        >
          <div ref={panelRef}>
            <div className="nexa-time-picker__columns">
              {getTimeColumns(value, rules, labels).map((column, index) => (
                <Column
                  key={column.unit}
                  id={`${ids.input}-${column.unit}`}
                  column={column}
                  autoFocus={index === 0}
                  onChoose={(time, byKey) => choose(time, !byKey && closeOnSelect)}
                  onDone={() => setOpen(false)}
                />
              ))}
            </div>
            {showNow && (
              <div className="nexa-time-picker__footer">
                <button
                  type="button"
                  className="nexa-time-picker__now"
                  disabled={!isTimeAllowed(now, rules)}
                  onClick={() => choose(getCurrentTime(rules))}
                >
                  {texts.now}
                </button>
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </FieldShell>
  );
}

/** One list. It has the focus itself; aria-activedescendant names the chosen option. */
function Column({
  id,
  column,
  autoFocus,
  onChoose,
  onDone,
}: {
  id: string;
  column: TimeColumn;
  autoFocus: boolean;
  onChoose: (time: ISOTime, byKey: boolean) => void;
  onDone: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const selected = column.options.findIndex((option) => option.selected);

  const opened = useRef(false);
  useLayoutEffect(() => {
    const list = ref.current!;
    if (!opened.current) {
      opened.current = true;
      centerTimeOption(list, list.children[getTimeScrollIndex(column)] as HTMLElement | undefined);
    } else if (selected !== -1) scrollOptionIntoView(list, list.children[selected] as HTMLElement);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when another option is chosen
  }, [selected]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const list = event.currentTarget;
    const rtl = getComputedStyle(list).direction === "rtl";
    const action = getTimeColumnKeyAction(event.key, column.options, rtl);
    if (!action) return;
    event.preventDefault();
    if (action.type === "done") onDone();
    else if (action.type === "choose") onChoose(column.options[action.index]!.time, true);
    else {
      const next = action.direction === 1 ? list.nextElementSibling : list.previousElementSibling;
      (next as HTMLElement | null)?.focus();
    }
  };

  return (
    <div
      ref={ref}
      className={cx("nexa-time-picker__column", `nexa-time-picker__column--${column.unit}`)}
      role="listbox"
      tabIndex={0}
      aria-label={column.label}
      aria-activedescendant={selected === -1 ? undefined : `${id}-${selected}`}
      data-autofocus={autoFocus ? "" : undefined}
      onKeyDown={handleKeyDown}
    >
      {column.options.map((option, index) => (
        <div
          key={option.text}
          id={`${id}-${index}`}
          className="nexa-time-picker__option"
          role="option"
          aria-selected={option.selected}
          aria-disabled={option.disabled || undefined}
          onClick={() => !option.disabled && onChoose(option.time, false)}
        >
          {option.text}
        </div>
      ))}
    </div>
  );
}
