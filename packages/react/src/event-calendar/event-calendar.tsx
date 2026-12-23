import {
  CALENDAR_NEXT_ICON_PATH,
  CALENDAR_PREVIOUS_ICON_PATH,
  EVENT_CALENDAR_ADD_ICON_PATH,
  EVENT_CALENDAR_LABELS,
  EVENT_CALENDAR_VIEWS,
  attachEventCalendarClock,
  cx,
  getCalendarEventClassName,
  getCurrentDateTime,
  getEventCalendarAgenda,
  getEventCalendarClassName,
  getEventCalendarDayView,
  getEventCalendarDays,
  getEventCalendarKeyDate,
  getEventCalendarMonth,
  getEventCalendarScrollOffset,
  getEventCalendarSlot,
  getEventCalendarTabStop,
  getEventCalendarTimeOffset,
  getEventCalendarTimes,
  getEventCalendarTitle,
  getEventLabel,
  getEventStartText,
  getEventTimeText,
  getToday,
  navigateEventCalendar,
  scrollEventCalendar,
  type CalendarEventInput,
  type EventCalendarLabels,
  type EventCalendarMonthDay,
  type EventCalendarOptions,
  type EventCalendarSlot,
  type EventCalendarView,
  type ISODate,
  type ISODateTime,
  type PlacedEvent,
} from "@nexa-ui/core";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from "react";
import { Button } from "../button/button";
import { ToggleGroup, ToggleGroupItem } from "../toggle-group/toggle-group";
import { PathIcon } from "../utils/icon";
import { mergeRefs } from "../utils/merge-refs";
import { useControllableState } from "../utils/use-controllable-state";

const NONE: readonly CalendarEventInput[] = [];

export interface EventCalendarProps
  extends EventCalendarOptions, Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  events?: readonly CalendarEventInput[];
  view?: EventCalendarView;
  defaultView?: EventCalendarView;
  onViewChange?: (view: EventCalendarView) => void;
  /** The views to choose from. With one there are no buttons. */
  views?: readonly EventCalendarView[];
  /** The chosen day. It decides which month, week or day you see. */
  date?: ISODate;
  defaultDate?: ISODate;
  onDateChange?: (date: ISODate) => void;
  /** What counts as now, such as "2026-12-23T14:30". Default: the user's clock. */
  now?: ISODateTime;
  /** An event was pressed, for example to show or change it in your own form. Without this, events are only text. */
  onEventPress?: (event: CalendarEventInput) => void;
  /**
   * Somebody wants to add an event: they pressed an empty place, or the "Add event" button that this gives you. Open
   * your own form, and put the new event in `events`. The calendar doesn't add anything by itself.
   */
  onAddEvent?: (slot: EventCalendarSlot) => void;
  /** Draws the inside of an event. The place, the size and the color stay as they are. */
  renderEvent?: (event: CalendarEventInput, view: EventCalendarView) => ReactNode;
  /** Something of your own in the header, such as a search field. */
  actions?: ReactNode;
  /** Height of the week, day and list views, which then scroll by themselves. */
  height?: number | string;
  /** Texts, for translation. */
  labels?: Partial<EventCalendarLabels>;
  ref?: Ref<HTMLDivElement>;
}

const vars = (values: Record<string, string | number | undefined>) => values as CSSProperties;

/**
 * Appointments in a month, a week, a day or a list.
 *
 *   <EventCalendar events={events} onEventPress={open} />
 */
export function EventCalendar({
  events = NONE,
  view: viewProp,
  defaultView,
  onViewChange,
  views = EVENT_CALENDAR_VIEWS,
  date: dateProp,
  defaultDate,
  onDateChange,
  now: nowProp,
  onEventPress,
  onAddEvent,
  renderEvent,
  actions,
  height,
  labels,
  showWeekends,
  showWeekNumbers = false,
  maxPerDay,
  startHour,
  endHour,
  firstDayOfWeek,
  hourCycle,
  locale,
  className,
  style,
  ref,
  ...rest
}: EventCalendarProps) {
  const dayView = getEventCalendarDayView(views);
  const options: EventCalendarOptions = {
    showWeekends,
    maxPerDay: dayView ? maxPerDay : Infinity,
    startHour,
    endHour,
    firstDayOfWeek,
    hourCycle,
    locale,
  };
  const texts = { ...EVENT_CALENDAR_LABELS, ...labels };
  const id = useId();
  // The clock starts in the browser: a server has another time.
  const [clock, setClock] = useState<ISODateTime | null>(null);
  useEffect(() => (nowProp ? undefined : attachEventCalendarClock(setClock)), [nowProp]);
  const now = nowProp ?? clock;
  const today = now?.slice(0, 10) ?? getToday();

  const [view, setView] = useControllableState<EventCalendarView>({
    value: viewProp,
    defaultValue: defaultView ?? views[0] ?? "month",
    onChange: onViewChange,
  });
  const [date, setDate] = useControllableState<ISODate>({
    value: dateProp,
    defaultValue: defaultDate ?? today,
    onChange: onDateChange,
  });
  const days = getEventCalendarDays(view, date, options);
  const tabStop = getEventCalendarTabStop(days, date)!;

  const rootRef = useRef<HTMLDivElement>(null);
  const merged = useMemo(() => mergeRefs(rootRef, ref), [ref]);
  /** The next render has another day or view, and that needs the focus. */
  const refocus = useRef(false);
  useLayoutEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    const root = rootRef.current;
    const target =
      root?.querySelector<HTMLElement>(`[data-event-day="${date}"]`) ??
      root?.querySelector<HTMLElement>("[data-event-body]");
    target?.focus();
  }, [date, view]);

  // Night is not the best place to start.
  useLayoutEffect(() => {
    const box = rootRef.current?.querySelector<HTMLElement>("[data-event-scroll]");
    if (!box) return;
    const rtl = getComputedStyle(box).direction === "rtl";
    const offset = getEventCalendarScrollOffset(days, now ?? getCurrentDateTime(), options);
    scrollEventCalendar(box, offset, days.indexOf(tabStop), rtl);
    // Only for another view: after that, the place is the user's.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  const openDay = (day: ISODate) => {
    refocus.current = day !== date || (!!dayView && dayView !== view);
    setDate(day);
    if (dayView) setView(dayView);
  };
  const onDayKey = (event: KeyboardEvent, day: ISODate) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const rtl = !!rootRef.current && getComputedStyle(rootRef.current).direction === "rtl";
    const next = getEventCalendarKeyDate(event.key, view, day, { ...options, rtl });
    if (!next) return;
    event.preventDefault();
    refocus.current = next !== date;
    setDate(next);
  };
  const pressSlot = (event: MouseEvent<HTMLElement>, day: ISODate, timed: boolean) => {
    if ((event.target as Element).closest("button, [data-event]")) return;
    const box = event.currentTarget.getBoundingClientRect();
    const offset = timed ? (event.clientY - box.top) / box.height : undefined;
    onAddEvent?.(getEventCalendarSlot(day, offset, options));
  };

  const renderOne = (event: CalendarEventInput, from: ISODate, until: ISODate, full: boolean) => {
    const name = getEventLabel(event, options, texts);
    const body = renderEvent?.(event, view) ?? (
      <>
        <span className="nexa-event-calendar__event-title">{event.title}</span>
        <span className="nexa-event-calendar__event-time">
          {full ? getEventTimeText(event, options, texts) : getEventStartText(event, options)}
        </span>
        {full && event.description && view !== "week" && (
          <span className="nexa-event-calendar__event-description">{event.description}</span>
        )}
      </>
    );
    const common = { className: getCalendarEventClassName(event), title: name, "data-event": event.value };
    if (!onEventPress) return <div {...common}>{body}</div>;
    const roving = view === "month" || view === "week";
    return (
      <button
        {...common}
        type="button"
        aria-label={name}
        tabIndex={!roving || (from <= tabStop && until >= tabStop) ? 0 : -1}
        onClick={() => onEventPress(event)}
      >
        {body}
      </button>
    );
  };
  const renderLane = (placed: PlacedEvent, from: ISODate) => (
    <li
      key={placed.event.value}
      className="nexa-event-calendar__lane"
      style={vars({ "--_lane": placed.lane, "--_span": placed.span })}
      data-before={placed.before ? "" : undefined}
      data-after={placed.after ? "" : undefined}
    >
      {renderOne(placed.event, from, placed.until, false)}
    </li>
  );
  const renderDay = (
    day: { date: ISODate; label: string; count: number; today: boolean },
    text: ReactNode,
  ) => (
    <button
      type="button"
      className="nexa-event-calendar__day"
      data-event-day={day.date}
      data-selected={day.date === date ? "" : undefined}
      tabIndex={day.date === tabStop ? 0 : -1}
      aria-label={`${day.label}, ${texts.events(day.count)}`}
      aria-current={day.today ? "date" : undefined}
      aria-describedby={`${id}-help`}
      onKeyDown={(event) => onDayKey(event, day.date)}
      onClick={() => openDay(day.date)}
    >
      {text}
    </button>
  );

  const renderMore = (day: EventCalendarMonthDay, lane: number) => (
    <li className="nexa-event-calendar__lane" style={vars({ "--_lane": lane })}>
      <button
        type="button"
        className="nexa-event-calendar__more"
        tabIndex={day.date === tabStop ? 0 : -1}
        aria-label={`${texts.more(day.more)}, ${day.label}`}
        onClick={() => openDay(day.date)}
      >
        {texts.more(day.more)}
      </button>
    </li>
  );

  const renderMonth = () => {
    const weeks = getEventCalendarMonth(events, date, today, options);
    return (
      <table className="nexa-event-calendar__month" aria-labelledby={`${id}-title`}>
        <thead>
          <tr>
            {showWeekNumbers && (
              <th scope="col" className="nexa-event-calendar__week">
                <span className="nexa-event-calendar__hidden">{texts.week}</span>
              </th>
            )}
            {weeks[0]?.days.map((day) => (
              <th key={day.weekday} scope="col" aria-label={day.weekdayLong}>
                {day.weekday}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week.days[0]!.date} style={vars({ "--_lines": week.lines })}>
              {showWeekNumbers && (
                <th
                  scope="row"
                  className="nexa-event-calendar__week"
                  aria-label={`${texts.week} ${week.number}`}
                >
                  {week.number}
                </th>
              )}
              {week.days.map((day) => (
                // The keyboard has the "Add event" button.
                <td
                  key={day.date}
                  className="nexa-event-calendar__cell"
                  data-outside={day.outside ? "" : undefined}
                  data-today={day.today ? "" : undefined}
                  data-slots={onAddEvent ? "" : undefined}
                  onClick={onAddEvent && ((event) => pressSlot(event, day.date, false))}
                >
                  {renderDay(day, day.day)}
                  <ul className="nexa-event-calendar__lanes">
                    {day.events.map((placed) => renderLane(placed, day.date))}
                    {day.more > 0 && renderMore(day, week.lines - 1)}
                  </ul>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  const renderTimes = (kind: "week" | "day") => {
    const times = getEventCalendarTimes(events, kind, date, today, options);
    const nowAt = now ? getEventCalendarTimeOffset(now, options) : null;
    return (
      <div
        className="nexa-event-calendar__time"
        style={vars({
          "--_days": times.days.length,
          "--_hours": times.hours.length,
          "--_lines": times.lanes,
        })}
        data-event-scroll=""
        data-event-body=""
        role="group"
        aria-labelledby={`${id}-title`}
        // In a week the days can have the focus; a day without events has nothing else to scroll with.
        tabIndex={kind === "day" ? 0 : undefined}
      >
        {(kind === "week" || times.lanes > 0) && (
          <div className="nexa-event-calendar__heads">
            <div className="nexa-event-calendar__corner">{times.lanes > 0 && texts.allDay}</div>
            {times.days.map((day) => (
              <div
                key={day.date}
                className="nexa-event-calendar__head"
                data-today={day.today ? "" : undefined}
              >
                {kind === "week" &&
                  renderDay(
                    day,
                    <>
                      <span>{day.weekday}</span> <span>{day.day}</span>
                    </>,
                  )}
                {times.lanes > 0 && (
                  <ul className="nexa-event-calendar__lanes">
                    {day.allDay.map((placed) => renderLane(placed, day.date))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
        <div className="nexa-event-calendar__columns" data-event-columns="">
          <div className="nexa-event-calendar__axis" aria-hidden="true">
            {times.hours.map(({ hour, text }) => (
              <div key={hour} className="nexa-event-calendar__hour">
                <span>{text}</span>
              </div>
            ))}
          </div>
          {times.days.map((day) => (
            <ul
              key={day.date}
              className="nexa-event-calendar__column"
              aria-label={day.label}
              data-slots={onAddEvent ? "" : undefined}
              onClick={onAddEvent && ((event) => pressSlot(event, day.date, true))}
            >
              {day.timed.map((item) => (
                <li
                  key={item.event.value}
                  className="nexa-event-calendar__timed"
                  data-short={item.short ? "" : undefined}
                  style={vars({
                    "--_top": item.top,
                    "--_height": item.height,
                    "--_column-index": item.column,
                    "--_columns": item.columns,
                  })}
                >
                  {renderOne(item.event, day.date, day.date, true)}
                </li>
              ))}
              {day.today && nowAt !== null && (
                <li
                  className="nexa-event-calendar__now"
                  style={vars({ "--_top": nowAt })}
                  aria-hidden="true"
                />
              )}
            </ul>
          ))}
        </div>
      </div>
    );
  };

  const renderAgenda = () => {
    const list = getEventCalendarAgenda(events, date, today, options);
    return (
      <div
        className="nexa-event-calendar__agenda"
        data-event-body=""
        tabIndex={height === undefined ? -1 : 0}
      >
        {list.length === 0 && <p className="nexa-event-calendar__empty">{texts.empty}</p>}
        {list.map((day) => (
          <section
            key={day.date}
            className="nexa-event-calendar__agenda-day"
            data-today={day.today ? "" : undefined}
          >
            <h3>{day.label}</h3>
            <ul>
              {day.events.map((event) => (
                <li key={event.value}>{renderOne(event, day.date, day.date, true)}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    );
  };

  return (
    <div
      role="group"
      aria-labelledby={rest["aria-label"] ? undefined : `${id}-title`}
      {...rest}
      ref={merged}
      className={cx(getEventCalendarClassName(view), className)}
      style={{
        ...vars({ "--nexa-event-calendar-height": typeof height === "number" ? `${height}px` : height }),
        ...style,
      }}
    >
      <div className="nexa-event-calendar__header">
        <h2 id={`${id}-title`} className="nexa-event-calendar__title" aria-live="polite">
          {getEventCalendarTitle(view, date, options)}
        </h2>
        {actions}
        <div className="nexa-event-calendar__nav">
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            aria-label={texts.previous[view]}
            onClick={() => setDate(navigateEventCalendar(view, date, -1, options))}
          >
            <PathIcon d={CALENDAR_PREVIOUS_ICON_PATH} />
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setDate(today)}>
            {texts.today}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            aria-label={texts.next[view]}
            onClick={() => setDate(navigateEventCalendar(view, date, 1, options))}
          >
            <PathIcon d={CALENDAR_NEXT_ICON_PATH} />
          </Button>
        </div>
        {views.length > 1 && (
          <ToggleGroup
            size="sm"
            aria-label={texts.view}
            allowEmpty={false}
            value={[view]}
            onValueChange={([next]) => next && setView(next as EventCalendarView)}
          >
            {views.map((one) => (
              <ToggleGroupItem key={one} value={one}>
                {texts.views[one]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )}
        {onAddEvent && (
          <Button size="sm" onClick={() => onAddEvent(getEventCalendarSlot(date))}>
            <PathIcon d={EVENT_CALENDAR_ADD_ICON_PATH} />
            {texts.add}
          </Button>
        )}
      </div>
      {view === "month" ? renderMonth() : view === "agenda" ? renderAgenda() : renderTimes(view)}
      <p className="nexa-event-calendar__hidden" id={`${id}-help`}>
        {texts.instructions}
      </p>
    </div>
  );
}
