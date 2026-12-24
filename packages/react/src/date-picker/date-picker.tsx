import {
  CALENDAR_ICON_PATH,
  CALENDAR_LOCALE,
  DATE_PICKER_LABELS,
  LISTBOX_CLEAR_ICON_PATH,
  commitDateText,
  cx,
  fromCalendarDates,
  getDatePickerClassName,
  getDatePickerFormValues,
  getDatePickerTexts,
  getDatePlaceholder,
  getInputIds,
  getInputNativeAttributes,
  getPresetDates,
  isDatePickerTypeable,
  isPresetActive,
  opensDatePicker,
  resolveDatePresets,
  resolveOptions,
  showsInputError,
  toCalendarDates,
  type CalendarOptions,
  type DatePickerLabels,
  type DatePickerOptions,
  type DatePreset,
  type DateRangePresetName,
  type FloatingOptions,
  type ISODate,
} from "@nexa-ui/core";
import {
  useId,
  useRef,
  useState,
  type FocusEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import {
  Calendar,
  useCalendarDates,
  type CalendarProps,
  type CalendarValueProps,
} from "../calendar/calendar";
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
  | "prefix"
  | "type"
  | "disabled"
  | "readOnly"
  | "required"
>;

export type DatePickerProps = NativeProps &
  DatePickerOptions &
  FloatingOptions &
  FieldProps &
  CalendarValueProps &
  Omit<CalendarOptions, "mode" | "size" | "disabled" | "readOnly" | "bordered"> &
  Pick<CalendarProps, "defaultMonth" | "onMonthChange" | "renderDay"> & {
    /** How dates look in the field: `{ dateStyle: "medium" }`. Default: 12/22/2026, in the order of `locale`. */
    format?: Intl.DateTimeFormatOptions;
    /** Off: dates can only be picked, not typed. */
    typeable?: boolean;
    /** Also open the calendar with a click on the field. Always on when it isn't typeable. */
    openOnClick?: boolean;
    /** Close after choosing. Default: true, except with mode "multiple". */
    closeOnSelect?: boolean;
    /** Ready-made choices next to the calendar. With mode "range" also by name: "last7Days". */
    presets?: readonly (DatePreset | DateRangePresetName)[];
    /** Replace the texts of the ones given by name. */
    presetLabels?: Partial<Record<DateRangePresetName, string>>;
    /** With mode "range": form name of the end date. Default: `name` + "End". */
    endName?: string;
    /** With mode "multiple": name at most this many dates in the field, then "& 2 more". */
    maxShown?: number;
    /** Content before the text, inside the box. */
    prefix?: ReactNode;
    /** Texts of the field. */
    labels?: Partial<DatePickerLabels>;
    /** Texts of the calendar. */
    calendarLabels?: CalendarProps["labels"];
    calendarSize?: CalendarOptions["size"];
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Where to render the calendar. Default: document.body. */
    container?: HTMLElement | null;
    /** Ref to the (first) text field. */
    ref?: Ref<HTMLInputElement>;
  };

/**
 * A text field for a date, with a calendar to pick it from.
 *
 *   <DatePicker label="Birthday" value={date} onValueChange={setDate} />       "2026-12-22"
 *   <DatePicker label="Stay" mode="range" numberOfMonths={2} />                { start, end }
 *
 * `ref` and unknown props go to the (first) text field.
 */
export function DatePicker({
  variant,
  size,
  disabled,
  readOnly,
  required,
  invalid,
  clearable,
  fullWidth,
  label,
  helperText,
  errorText,
  name,
  endName,
  mode,
  value,
  defaultValue,
  onValueChange,
  min,
  max,
  isDateDisabled,
  locale = CALENDAR_LOCALE,
  firstDayOfWeek,
  numberOfMonths,
  showOutsideDays,
  fixedWeeks,
  showWeekNumbers,
  showToday,
  minDays,
  maxDays,
  maxSelected,
  today,
  defaultMonth,
  onMonthChange,
  renderDay,
  format,
  typeable: typeableProp,
  openOnClick,
  closeOnSelect = mode !== "multiple",
  presets: presetsProp,
  presetLabels,
  maxShown,
  prefix,
  labels,
  calendarLabels,
  calendarSize,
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
  "aria-label": ariaLabel,
  ref,
  ...rest
}: DatePickerProps) {
  const field: DatePickerOptions = {
    variant,
    size,
    disabled,
    readOnly,
    required,
    invalid,
    clearable,
    fullWidth,
  };
  const calendar = {
    min,
    max,
    isDateDisabled,
    locale,
    firstDayOfWeek,
    numberOfMonths,
    showOutsideDays,
    fixedWeeks,
    showWeekNumbers,
    showToday,
    minDays,
    maxDays,
    maxSelected,
    today,
  };
  const options = { ...calendar, mode };
  const texts = resolveOptions(DATE_PICKER_LABELS, labels);
  const range = mode === "range";
  const typeable = isDatePickerTypeable({ mode, typeable: typeableProp });
  const presets = resolveDatePresets(presetsProp, { locale, firstDayOfWeek, today, labels: presetLabels });
  const locked = !!disabled || !!readOnly;

  const [dates, setDates] = useCalendarDates({
    mode,
    value,
    defaultValue,
    onValueChange,
  } as CalendarValueProps);
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  /** What is being typed in each field; null when not typing. */
  const [typed, setTyped] = useState<readonly (string | null)[]>([null, null]);
  /** A period of which only one end has been typed. */
  const [partial, setPartial] = useState<readonly (ISODate | null)[] | null>(null);
  /** Opened by a click in a field where one can type: leave the focus there. */
  const [keepFocus, setKeepFocus] = useState(false);

  const controlRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  /** Where focus goes back to; the calendar button when null. */
  const openerRef = useRef<HTMLElement>(null);

  const baseId = useId();
  const ids = getInputIds(baseId);
  if (id) ids.input = id;
  const parts = { helperText: helperText != null, errorText: errorText != null };
  const native = getInputNativeAttributes(field, ids, parts);
  const fields = partial ?? dates;
  const shown = getDatePickerTexts(mode, fields, locale, format, maxShown, texts.more);
  const form = getDatePickerFormValues(mode, dates);

  const change = (next: readonly ISODate[]) => {
    setPartial(null);
    setTyped([null, null]);
    setDates(next);
  };
  /** Turns typed text into the value. False when it isn't an allowed date. */
  const commit = (index: number): boolean => {
    const text = typed[index];
    if (text == null) return true;
    const result = commitDateText(text, index, fields, options);
    if (result.type === "ignore") return false;
    if (result.type === "change") change(result.dates);
    else {
      setPartial(result.dates);
      setTyped(typed.map((other, i) => (i === index ? null : other)));
    }
    return true;
  };
  const show = (opener: HTMLElement | null, focusCalendar = true) => {
    if (locked || open) return;
    openerRef.current = opener;
    setKeepFocus(!focusCalendar);
    setOpen(true);
  };
  const clear = () => {
    change([]);
    controlRef.current?.querySelector("input")?.focus();
  };
  const choosePreset = (preset: DatePreset) => {
    const next = getPresetDates(preset, options);
    if (!next) return;
    change(next);
    if (closeOnSelect) setOpen(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>, index: number) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || locked) return;
    if (opensDatePicker(event, typeable)) {
      event.preventDefault();
      commit(index);
      if (open) panelRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
      else show(event.currentTarget);
    } else if (event.key === "Enter" && typed[index] != null) {
      // First make it the value; the next Enter sends the form.
      event.preventDefault();
      commit(index);
    }
  };
  const handleBlur = (event: FocusEvent<HTMLInputElement>, index: number) => {
    onBlur?.(event);
    // Switching to another window also blurs, but the element stays active.
    if (document.activeElement === event.currentTarget) return;
    // Not a date: back to what it was.
    if (!commit(index)) setTyped([null, null]);
  };
  const leaveControl = (event: FocusEvent<HTMLElement>) => {
    const next = event.relatedTarget;
    const inside = (element: Element | null | undefined) => !!element?.contains(next);
    if (inside(event.currentTarget) || document.activeElement === event.target) return;
    if (inside(panelRef.current?.parentElement)) return;
    setPartial(null);
    if (open && keepFocus) setOpen(false);
  };

  const hint = placeholder ?? (typeable ? getDatePlaceholder(locale) : undefined);
  const renderInput = (index: 0 | 1) => {
    const inputId = index === 0 ? ids.input : `${baseId}-end`;
    // Two fields share one label: "Stay Start date".
    const own = range ? (index === 0 ? texts.start : texts.end) : undefined;
    return (
      <input
        autoComplete="off"
        {...(index === 0 ? rest : undefined)}
        {...native}
        id={inputId}
        ref={index === 0 ? ref : undefined}
        type="text"
        className="nexa-input__native"
        aria-label={
          own
            ? label == null && ariaLabel
              ? `${ariaLabel} ${own}`
              : own
            : label == null
              ? ariaLabel
              : undefined
        }
        aria-labelledby={own && label != null ? `${ids.label} ${inputId}` : rest["aria-labelledby"]}
        placeholder={hint}
        readOnly={readOnly || !typeable}
        value={typed[index] ?? shown[index] ?? ""}
        onChange={(event) => setTyped(typed.map((text, i) => (i === index ? event.target.value : text)))}
        onKeyDown={(event) => handleKeyDown(event, index)}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented && (openOnClick || !typeable)) show(event.currentTarget, !typeable);
        }}
        onBlur={(event) => handleBlur(event, index)}
      />
    );
  };

  return (
    <FieldShell
      className={cx(getDatePickerClassName({ ...field, mode, typeable }), className)}
      ids={ids}
      label={label}
      helperText={helperText}
      errorText={errorText}
      showError={showsInputError(field, parts)}
      required={required}
      disabled={disabled}
      name={range ? undefined : name}
      values={form.values}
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
          {renderInput(0)}
          {range && (
            <>
              <span className="nexa-date-picker__separator" aria-hidden="true">
                –
              </span>
              {renderInput(1)}
            </>
          )}
          {clearable && !locked && fields.some(Boolean) && (
            <button
              type="button"
              className="nexa-date-picker__clear"
              aria-label={texts.clear}
              onClick={clear}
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
              <PathIcon d={CALENDAR_ICON_PATH} />
            </button>
          </PopoverTrigger>
        </PopoverAnchor>
        <PopoverContent
          size="auto"
          modal
          className="nexa-date-picker__popover"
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
          <div className="nexa-date-picker__panel" ref={panelRef}>
            {presets.length > 0 && (
              <div className="nexa-date-picker__presets" role="group" aria-label={texts.presets}>
                {presets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    className="nexa-date-picker__preset"
                    aria-pressed={isPresetActive(preset, dates, options)}
                    disabled={getPresetDates(preset, options) === null}
                    onClick={() => choosePreset(preset)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            )}
            <Calendar
              {...calendar}
              {...({
                mode,
                value: fromCalendarDates(mode, dates),
                onValueChange: (next: CalendarProps["value"]) => change(toCalendarDates(next)),
              } as CalendarValueProps)}
              size={calendarSize}
              defaultMonth={defaultMonth}
              onMonthChange={onMonthChange}
              onComplete={() => closeOnSelect && setOpen(false)}
              labels={calendarLabels}
              renderDay={renderDay}
              autoFocus
            />
          </div>
        </PopoverContent>
      </Popover>
      {range && name && form.end && (
        <>
          <input type="hidden" name={name} value={form.values[0]} disabled={disabled} />
          <input type="hidden" name={endName ?? `${name}End`} value={form.end} disabled={disabled} />
        </>
      )}
    </FieldShell>
  );
}
