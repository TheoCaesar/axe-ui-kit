import {
  CALENDAR_FOCUSED_SELECTOR,
  CALENDAR_LABELS,
  CALENDAR_NEXT_ICON_PATH,
  CALENDAR_PREVIOUS_ICON_PATH,
  canNavigateCalendar,
  chooseCalendarDate,
  chooseCalendarPeriod,
  createCalendarState,
  cx,
  fromCalendarDates,
  getCalendarButtonAttributes,
  getCalendarCellAttributes,
  getCalendarClassName,
  getCalendarKeyState,
  getCalendarMonths,
  getCalendarNavLabels,
  getCalendarPeriods,
  getCalendarTitles,
  getCalendarWeekdays,
  goToToday,
  navigateCalendar,
  resolveOptions,
  showCalendarDate,
  toCalendarDates,
  zoomOutCalendar,
  type CalendarChoice,
  type CalendarDay,
  type CalendarLabels,
  type CalendarMonth,
  type CalendarOptions,
  type CalendarState,
  type CalendarValue,
  type DateRange,
  type ISODate,
} from "@nexa-ui/core";
import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { PathIcon } from "../utils/icon";
import { mergeRefs } from "../utils/merge-refs";
import { useControllableState } from "../utils/use-controllable-state";

/** `value` is a date, a list or a period, depending on `mode`; the types follow along. */
export type CalendarValueProps =
  | {
      mode?: "single";
      /** Controlled value, such as "2026-12-22"; null means nothing is chosen. */
      value?: ISODate | null;
      defaultValue?: ISODate | null;
      onValueChange?: (value: ISODate | null) => void;
    }
  | {
      mode: "multiple";
      value?: readonly ISODate[];
      defaultValue?: readonly ISODate[];
      onValueChange?: (value: ISODate[]) => void;
    }
  | {
      mode: "range";
      value?: DateRange | null;
      defaultValue?: DateRange | null;
      /** Called when both ends are chosen. */
      onValueChange?: (value: DateRange | null) => void;
    };

/** The chosen dates as a sorted list, whatever the mode. */
export function useCalendarDates({ mode, value, defaultValue, onValueChange }: CalendarValueProps) {
  const [dates, setDates] = useControllableState<readonly ISODate[]>({
    value: useMemo(() => (value === undefined ? undefined : toCalendarDates(value)), [value]),
    defaultValue: toCalendarDates(defaultValue),
    onChange: (next) =>
      (onValueChange as ((value: CalendarValue) => void) | undefined)?.(fromCalendarDates(mode, next)),
  });
  const change = (next: readonly ISODate[]) => {
    if (next.join() !== dates.join()) setDates(next);
  };
  return [dates, change] as const;
}

export type CalendarProps = Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "children" | "autoFocus"> &
  Omit<CalendarOptions, "mode"> &
  CalendarValueProps & {
    /** Month to start with when nothing is chosen: any date in it. */
    defaultMonth?: ISODate;
    /** Another month came on screen; gives its first day. For loading events or prices. */
    onMonthChange?: (month: ISODate) => void;
    /** The choice is complete, also when it is the same as before. */
    onComplete?: () => void;
    /** Replace texts, e.g. to translate them. Names of days and months come from `locale`. */
    labels?: Partial<CalendarLabels>;
    /** Draws the inside of a day your own way, such as with a dot or a price. */
    renderDay?: (day: CalendarDay) => ReactNode;
    /** Give the focused day focus when the popover or dialog around the calendar opens. */
    autoFocus?: boolean;
    ref?: Ref<HTMLDivElement>;
  };

/**
 * Pick a day, several days or a period from a calendar that is always visible.
 * Dates are strings such as "2026-12-22". For a text field use <DatePicker>.
 *
 *   <Calendar value={day} onValueChange={setDay} />
 *   <Calendar mode="range" numberOfMonths={2} onValueChange={({ start, end }) => …} />
 */
export function Calendar({
  mode,
  size,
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
  disabled,
  readOnly,
  bordered,
  today,
  value,
  defaultValue,
  onValueChange,
  defaultMonth,
  onMonthChange,
  onComplete,
  labels,
  renderDay,
  autoFocus,
  className,
  ref,
  ...rest
}: CalendarProps) {
  const options: CalendarOptions = {
    mode,
    size,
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
    disabled,
    readOnly,
    bordered,
    today,
  };
  const texts = resolveOptions(CALENDAR_LABELS, labels);
  const [dates, setDates] = useCalendarDates({
    mode,
    value,
    defaultValue,
    onValueChange,
  } as CalendarValueProps);
  const [state, setState] = useState(() => createCalendarState(dates, options, defaultMonth));
  const rootRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMemo(() => mergeRefs(rootRef, ref), [ref]);
  const baseId = useId();

  // A new value from outside: show it.
  const key = dates.join();
  const [seenKey, setSeenKey] = useState(key);
  if (key !== seenKey) {
    setSeenKey(key);
    if (dates[0] !== undefined && !dates.includes(state.focused))
      setState({ ...showCalendarDate(state, dates[0], options), start: null });
  }

  // Focus follows the focused day, but only after something the user did in here.
  const moveFocus = useRef(false);
  useLayoutEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    rootRef.current?.querySelector<HTMLElement>(CALENDAR_FOCUSED_SELECTOR)?.focus();
  });

  const update = (next: CalendarState, focus = false) => {
    moveFocus.current = focus;
    setState(next);
    if (next.month !== state.month) onMonthChange?.(next.month);
  };
  const apply = (choice: CalendarChoice, focus: boolean) => {
    update(choice.state, focus);
    // Chosen in here, so there is nothing new to show.
    setSeenKey(choice.dates.join());
    setDates(choice.dates);
    if (choice.done) onComplete?.();
  };
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const next = getCalendarKeyState(state, event, options, rtl);
    if (!next) return;
    event.preventDefault();
    update(next, true);
  };

  const navLabels = getCalendarNavLabels(state.view, labels);
  const nav = (direction: -1 | 1) => (
    <button
      type="button"
      className="nexa-calendar__nav"
      aria-label={direction === -1 ? navLabels.previous : navLabels.next}
      // Not `disabled`: that would drop the keyboard focus at the last month.
      aria-disabled={canNavigateCalendar(state, direction, options) ? undefined : true}
      onClick={() => update(navigateCalendar(state, direction, options))}
    >
      <PathIcon d={direction === -1 ? CALENDAR_PREVIOUS_ICON_PATH : CALENDAR_NEXT_ICON_PATH} />
    </button>
  );
  const titles = getCalendarTitles(state, options, labels);
  const titleId = (index: number) => `${baseId}-title-${index}`;

  const renderMonth = ({ month, weeks }: CalendarMonth, index: number) => (
    <table
      key={month}
      className="nexa-calendar__grid"
      role="grid"
      aria-labelledby={titleId(index)}
      data-title={titles[index]?.text}
      aria-multiselectable={mode === "multiple" || mode === "range" ? true : undefined}
      aria-readonly={readOnly || undefined}
    >
      <thead>
        <tr>
          {showWeekNumbers && (
            <th scope="col" className="nexa-calendar__weekday">
              {texts.week}
            </th>
          )}
          {getCalendarWeekdays(options).map((day) => (
            <th key={day.long} scope="col" className="nexa-calendar__weekday" aria-label={day.long}>
              {day.short}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeks.map((week) => (
          <tr key={week.days[0]!.date}>
            {showWeekNumbers && (
              <th scope="row" className="nexa-calendar__week-number" aria-label={week.label}>
                {week.number}
              </th>
            )}
            {week.days.map((day) => (
              <td key={day.date} className="nexa-calendar__cell" {...getCalendarCellAttributes(day)}>
                {!day.hidden && (
                  <button
                    className="nexa-calendar__day"
                    {...getCalendarButtonAttributes(day)}
                    data-autofocus={autoFocus && day.focused ? "" : undefined}
                    onClick={() => apply(chooseCalendarDate(state, dates, day.date, options), true)}
                    onPointerEnter={() => {
                      if (state.start !== null) setState({ ...state, hovered: day.date });
                    }}
                  >
                    {renderDay ? renderDay(day) : day.text}
                  </button>
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <div
      role="group"
      aria-label={rest["aria-labelledby"] ? undefined : texts.calendar}
      {...rest}
      ref={mergedRef}
      className={cx(getCalendarClassName(options), className)}
    >
      <div className="nexa-calendar__header">
        {nav(-1)}
        <div className="nexa-calendar__titles" aria-live="polite">
          {titles.map((title, index) =>
            title.action === null ? (
              <span key={index} className="nexa-calendar__title" id={titleId(index)}>
                {title.text}
              </span>
            ) : (
              <button
                key={index}
                type="button"
                className="nexa-calendar__title"
                id={titleId(index)}
                aria-label={`${title.text}, ${title.action}`}
                disabled={disabled}
                onClick={() => update(zoomOutCalendar(state, index), true)}
              >
                {title.text}
              </button>
            ),
          )}
        </div>
        {nav(1)}
      </div>
      {state.view === "days" ? (
        <div
          className="nexa-calendar__months"
          onKeyDown={handleKeyDown}
          onPointerLeave={() => state.hovered !== null && setState({ ...state, hovered: null })}
        >
          {getCalendarMonths(state, dates, options, labels).map(renderMonth)}
        </div>
      ) : (
        <div
          className="nexa-calendar__periods"
          role="grid"
          aria-labelledby={titleId(0)}
          onKeyDown={handleKeyDown}
        >
          {getCalendarPeriods(state, dates, options).map((row) => (
            <div key={row[0]!.date} className="nexa-calendar__period-row" role="row">
              {row.map((period) => (
                <div
                  key={period.date}
                  className="nexa-calendar__period-cell"
                  role="gridcell"
                  aria-selected={period.selected}
                >
                  <button
                    className="nexa-calendar__period"
                    {...getCalendarButtonAttributes(period)}
                    onClick={() => update(chooseCalendarPeriod(state, period.date, options), true)}
                  >
                    {period.text}
                  </button>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
      {showToday && (
        <div className="nexa-calendar__footer">
          <button
            type="button"
            className="nexa-calendar__today"
            disabled={disabled}
            onClick={() => apply(goToToday(state, dates, options), false)}
          >
            {texts.today}
          </button>
        </div>
      )}
    </div>
  );
}
