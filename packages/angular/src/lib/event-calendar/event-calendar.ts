import { NgTemplateOutlet } from "@angular/common";
import {
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  TemplateRef,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  linkedSignal,
  model,
  numberAttribute,
  output,
  signal,
  untracked,
} from "@angular/core";
import {
  CALENDAR_NEXT_ICON_PATH,
  CALENDAR_PREVIOUS_ICON_PATH,
  EVENT_CALENDAR_ADD_ICON_PATH,
  EVENT_CALENDAR_LABELS,
  EVENT_CALENDAR_VIEWS,
  attachEventCalendarClock,
  createId,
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
  type EventCalendarOptions,
  type EventCalendarSlot,
  type EventCalendarView,
  type ISODate,
  type ISODateTime,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NEXA_TOGGLE_GROUP } from "../toggle-group/toggle-group";
import { NexaPathIcon } from "../utils/icon";

/** A number is px. */
function toLength(value: number | string | undefined): string | undefined {
  return typeof value === "number" || (value && !Number.isNaN(Number(value))) ? `${value}px` : value;
}
const optionalNumber = (value: unknown) => (value === undefined ? undefined : numberAttribute(value));

/** Draws the inside of an event: `<ng-template nexaCalendarEvent let-event let-view="view">`. */
@Directive({ selector: "ng-template[nexaCalendarEvent]" })
export class NexaCalendarEvent {
  readonly template =
    inject<TemplateRef<{ $implicit: CalendarEventInput; view: EventCalendarView }>>(TemplateRef);
}

/**
 * Appointments in a month, a week, a day or a list. What you put inside goes
 * into the header, such as a search field.
 *
 *   <nexa-event-calendar [events]="events" pressable (eventPress)="open($event)" />
 */
@Component({
  selector: "nexa-event-calendar",
  imports: [NgTemplateOutlet, NexaButton, NEXA_TOGGLE_GROUP, NexaPathIcon],
  host: {
    role: "group",
    "[class]": "className()",
    "[style.--nexa-event-calendar-height]": "height()",
    "[attr.aria-label]": "ariaLabel() ?? null",
    "[attr.aria-labelledby]": "ariaLabel() ? null : baseId + '-title'",
  },
  template: `
    <div class="nexa-event-calendar__header">
      <h2 [id]="baseId + '-title'" class="nexa-event-calendar__title" aria-live="polite">{{ heading() }}</h2>
      <ng-content />
      <div class="nexa-event-calendar__nav">
        <button
          nexaButton
          variant="ghost"
          size="sm"
          iconOnly
          [attr.aria-label]="texts().previous[view()]"
          (click)="navigate(-1)"
        >
          <svg nexaPathIcon [d]="previousPath" />
        </button>
        <button nexaButton variant="secondary" size="sm" (click)="date.set(today())">
          {{ texts().today }}
        </button>
        <button
          nexaButton
          variant="ghost"
          size="sm"
          iconOnly
          [attr.aria-label]="texts().next[view()]"
          (click)="navigate(1)"
        >
          <svg nexaPathIcon [d]="nextPath" />
        </button>
      </div>
      @if (views().length > 1) {
        <nexa-toggle-group
          size="sm"
          [attr.aria-label]="texts().view"
          [allowEmpty]="false"
          [value]="[view()]"
          (valueChange)="chooseView($event)"
        >
          @for (one of views(); track one) {
            <button nexaToggleItem [value]="one">{{ texts().views[one] }}</button>
          }
        </nexa-toggle-group>
      }
      @if (addable()) {
        <button nexaButton size="sm" (click)="eventAdd.emit(shownDate())">
          <svg nexaPathIcon [d]="addPath" />{{ texts().add }}
        </button>
      }
    </div>

    @if (view() === "month") {
      <table class="nexa-event-calendar__month" [attr.aria-labelledby]="baseId + '-title'">
        <thead>
          <tr>
            @if (showWeekNumbers()) {
              <th scope="col" class="nexa-event-calendar__week">
                <span class="nexa-event-calendar__hidden">{{ texts().week }}</span>
              </th>
            }
            @for (day of month()[0]?.days; track day.weekday) {
              <th scope="col" [attr.aria-label]="day.weekdayLong">{{ day.weekday }}</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (week of month(); track week.days[0]!.date) {
            <tr [style.--_lines]="week.lines">
              @if (showWeekNumbers()) {
                <th
                  scope="row"
                  class="nexa-event-calendar__week"
                  [attr.aria-label]="texts().week + ' ' + week.number"
                >
                  {{ week.number }}
                </th>
              }
              @for (day of week.days; track day.date) {
                <!-- The keyboard has the "Add event" button. -->
                <td
                  class="nexa-event-calendar__cell"
                  [attr.data-outside]="day.outside ? '' : null"
                  [attr.data-today]="day.today ? '' : null"
                  [attr.data-slots]="selectable() ? '' : null"
                  (click)="pressSlot($event, day.date, false)"
                >
                  <ng-container
                    [ngTemplateOutlet]="dayButton"
                    [ngTemplateOutletContext]="{ $implicit: day, week: false }"
                  />
                  <ul class="nexa-event-calendar__lanes">
                    @for (placed of day.events; track placed.event.value) {
                      <ng-container
                        [ngTemplateOutlet]="lane"
                        [ngTemplateOutletContext]="{ $implicit: placed, from: day.date }"
                      />
                    }
                    @if (day.more > 0) {
                      <li class="nexa-event-calendar__lane" [style.--_lane]="week.lines - 1">
                        <button
                          type="button"
                          class="nexa-event-calendar__more"
                          [attr.tabindex]="day.date === tabStop() ? 0 : -1"
                          [attr.aria-label]="texts().more(day.more) + ', ' + day.label"
                          (click)="openDay(day.date)"
                        >
                          {{ texts().more(day.more) }}
                        </button>
                      </li>
                    }
                  </ul>
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    } @else if (view() === "agenda") {
      <div class="nexa-event-calendar__agenda" data-event-body [attr.tabindex]="height() ? 0 : -1">
        @for (day of agenda(); track day.date) {
          <section class="nexa-event-calendar__agenda-day" [attr.data-today]="day.today ? '' : null">
            <h3>{{ day.label }}</h3>
            <ul>
              @for (event of day.events; track event.value) {
                <li>
                  <ng-container
                    [ngTemplateOutlet]="one"
                    [ngTemplateOutletContext]="{
                      $implicit: event,
                      from: day.date,
                      until: day.date,
                      full: true,
                    }"
                  />
                </li>
              }
            </ul>
          </section>
        } @empty {
          <p class="nexa-event-calendar__empty">{{ texts().empty }}</p>
        }
      </div>
    } @else {
      @let shown = times();
      @let week = view() === "week";
      <!-- In a week the days can have the focus; a day without events has nothing else to scroll with. -->
      <div
        class="nexa-event-calendar__time"
        [style.--_days]="shown.days.length"
        [style.--_hours]="shown.hours.length"
        [style.--_lines]="shown.lanes"
        data-event-scroll
        data-event-body
        role="group"
        [attr.aria-labelledby]="baseId + '-title'"
        [attr.tabindex]="week ? null : 0"
      >
        @if (week || shown.lanes > 0) {
          <div class="nexa-event-calendar__heads">
            <div class="nexa-event-calendar__corner">{{ shown.lanes > 0 ? texts().allDay : "" }}</div>
            @for (day of shown.days; track day.date) {
              <div class="nexa-event-calendar__head" [attr.data-today]="day.today ? '' : null">
                @if (week) {
                  <ng-container
                    [ngTemplateOutlet]="dayButton"
                    [ngTemplateOutletContext]="{ $implicit: day, week: true }"
                  />
                }
                @if (shown.lanes > 0) {
                  <ul class="nexa-event-calendar__lanes">
                    @for (placed of day.allDay; track placed.event.value) {
                      <ng-container
                        [ngTemplateOutlet]="lane"
                        [ngTemplateOutletContext]="{ $implicit: placed, from: day.date }"
                      />
                    }
                  </ul>
                }
              </div>
            }
          </div>
        }
        <div class="nexa-event-calendar__columns" data-event-columns>
          <div class="nexa-event-calendar__axis" aria-hidden="true">
            @for (hour of shown.hours; track hour.hour) {
              <div class="nexa-event-calendar__hour">
                <span>{{ hour.text }}</span>
              </div>
            }
          </div>
          @for (day of shown.days; track day.date) {
            <ul
              class="nexa-event-calendar__column"
              [attr.aria-label]="day.label"
              [attr.data-slots]="selectable() ? '' : null"
              (click)="pressSlot($event, day.date, true)"
            >
              @for (item of day.timed; track item.event.value) {
                <li
                  class="nexa-event-calendar__timed"
                  [attr.data-short]="item.short ? '' : null"
                  [style.--_top]="item.top"
                  [style.--_height]="item.height"
                  [style.--_column-index]="item.column"
                  [style.--_columns]="item.columns"
                >
                  <ng-container
                    [ngTemplateOutlet]="one"
                    [ngTemplateOutletContext]="{
                      $implicit: item.event,
                      from: day.date,
                      until: day.date,
                      full: true,
                    }"
                  />
                </li>
              }
              @if (day.today && nowAt() !== null) {
                <li class="nexa-event-calendar__now" [style.--_top]="nowAt()" aria-hidden="true"></li>
              }
            </ul>
          }
        </div>
      </div>
    }

    <p class="nexa-event-calendar__hidden" [id]="baseId + '-help'">{{ texts().instructions }}</p>

    <ng-template #dayButton let-day let-week="week">
      <button
        type="button"
        class="nexa-event-calendar__day"
        [attr.data-event-day]="day.date"
        [attr.data-selected]="day.date === shownDate() ? '' : null"
        [attr.tabindex]="day.date === tabStop() ? 0 : -1"
        [attr.aria-label]="day.label + ', ' + texts().events(day.count)"
        [attr.aria-current]="day.today ? 'date' : null"
        [attr.aria-describedby]="baseId + '-help'"
        (keydown)="onDayKey($event)"
        (click)="openDay(day.date)"
      >
        @if (week) {
          <span>{{ day.weekday }}</span>
        }
        <span>{{ day.day }}</span>
      </button>
    </ng-template>

    <ng-template #lane let-placed let-from="from">
      <li
        class="nexa-event-calendar__lane"
        [style.--_lane]="placed.lane"
        [style.--_span]="placed.span"
        [attr.data-before]="placed.before ? '' : null"
        [attr.data-after]="placed.after ? '' : null"
      >
        <ng-container
          [ngTemplateOutlet]="one"
          [ngTemplateOutletContext]="{ $implicit: placed.event, from, until: placed.until, full: false }"
        />
      </li>
    </ng-template>

    <ng-template #one let-event let-from="from" let-until="until" let-full="full">
      @if (pressable()) {
        <button
          type="button"
          [class]="eventClass(event)"
          [attr.title]="label(event)"
          [attr.aria-label]="label(event)"
          [attr.data-event]="event.value"
          [attr.tabindex]="hasTab(from, until) ? 0 : -1"
          (click)="eventPress.emit(event)"
        >
          <ng-container [ngTemplateOutlet]="inside" [ngTemplateOutletContext]="{ $implicit: event, full }" />
        </button>
      } @else {
        <div [class]="eventClass(event)" [attr.title]="label(event)" [attr.data-event]="event.value">
          <ng-container [ngTemplateOutlet]="inside" [ngTemplateOutletContext]="{ $implicit: event, full }" />
        </div>
      }
    </ng-template>

    <ng-template #inside let-event let-full="full">
      @if (ownEvent(); as own) {
        <ng-container
          [ngTemplateOutlet]="own.template"
          [ngTemplateOutletContext]="{ $implicit: event, view: view() }"
        />
      } @else {
        <span class="nexa-event-calendar__event-title">{{ event.title }}</span>
        <span class="nexa-event-calendar__event-time">{{ time(event, full) }}</span>
        @if (full && event.description && view() !== "week") {
          <span class="nexa-event-calendar__event-description">{{ event.description }}</span>
        }
      }
    </ng-template>
  `,
})
export class NexaEventCalendar {
  readonly events = input<readonly CalendarEventInput[]>([]);
  /** Supports `[(view)]`. */
  readonly view = model<EventCalendarView>("month");
  /** The views to choose from. With one there are no buttons. */
  readonly views = input<readonly EventCalendarView[]>(EVENT_CALENDAR_VIEWS);
  /** The chosen day. It decides which month, week or day you see. Default: today. Supports `[(date)]`. */
  readonly date = model<ISODate>();
  /** What counts as now, such as "2026-12-23T14:30". Default: the user's clock. */
  readonly now = input<ISODateTime>();
  /** Events can be pressed: listen to `(eventPress)`. */
  readonly pressable = input(false, { transform: booleanAttribute });
  /** Empty days and half hours can be pressed: listen to `(slotPress)`. Also use `addable`, for the keyboard. */
  readonly selectable = input(false, { transform: booleanAttribute });
  /** An "Add event" button: listen to `(eventAdd)`. */
  readonly addable = input(false, { transform: booleanAttribute });
  /** Saturday and Sunday. */
  readonly showWeekends = input(true, { transform: booleanAttribute });
  /** The number of the week, in the month view. */
  readonly showWeekNumbers = input(false, { transform: booleanAttribute });
  /** Events per day in the month view. The others are behind "2 more". */
  readonly maxPerDay = input(undefined, { transform: optionalNumber });
  /** The hours in the week and day views, 0 to 24. */
  readonly startHour = input(undefined, { transform: optionalNumber });
  readonly endHour = input(undefined, { transform: optionalNumber });
  /** 0 = Sunday, 1 = Monday. Default: what is usual for `locale`. */
  readonly firstDayOfWeek = input(undefined, { transform: optionalNumber });
  /** 12 (with AM and PM) or 24. Default: what is usual for `locale`. */
  readonly hourCycle = input<12 | 24>();
  readonly locale = input<string>();
  /** Height of the week, day and list views, which then scroll by themselves. */
  readonly height = input(undefined, { transform: toLength });
  /** Texts, for translation. */
  readonly labels = input<Partial<EventCalendarLabels>>({});
  readonly ariaLabel = input<string>();

  /** An event was pressed. Needs `pressable`. */
  readonly eventPress = output<CalendarEventInput>();
  /** An empty day or half hour was pressed. Needs `selectable`. */
  readonly slotPress = output<EventCalendarSlot>();
  /** "Add event" was pressed. Sends the chosen day. Needs `addable`. */
  readonly eventAdd = output<ISODate>();

  protected readonly ownEvent = contentChild(NexaCalendarEvent);
  protected readonly baseId = createId("nexa-event-calendar");
  protected readonly previousPath = CALENDAR_PREVIOUS_ICON_PATH;
  protected readonly nextPath = CALENDAR_NEXT_ICON_PATH;
  protected readonly addPath = EVENT_CALENDAR_ADD_ICON_PATH;
  protected readonly eventClass = getCalendarEventClassName;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  private readonly dayView = computed(() => getEventCalendarDayView(this.views()));
  private readonly options = computed<EventCalendarOptions>(() => ({
    showWeekends: this.showWeekends(),
    maxPerDay: this.dayView() ? this.maxPerDay() : Infinity,
    startHour: this.startHour(),
    endHour: this.endHour(),
    firstDayOfWeek: this.firstDayOfWeek(),
    hourCycle: this.hourCycle(),
    locale: this.locale(),
  }));
  protected readonly texts = computed(() => ({ ...EVENT_CALENDAR_LABELS, ...this.labels() }));
  protected readonly className = computed(() => getEventCalendarClassName(this.view()));

  // The clock starts in the browser: a server has another time.
  private readonly clock = signal<ISODateTime | null>(null);
  private readonly currentTime = computed(() => this.now() ?? this.clock());
  protected readonly today = computed(() => this.currentTime()?.slice(0, 10) ?? getToday());
  /** Stays where it is when a new day begins. */
  private readonly firstDate = linkedSignal<ISODateTime | undefined, ISODate>({
    source: this.now,
    computation: (now, previous) => previous?.value ?? now?.slice(0, 10) ?? getToday(),
  });
  protected readonly shownDate = computed(() => this.date() ?? this.firstDate());
  private readonly days = computed(() => getEventCalendarDays(this.view(), this.shownDate(), this.options()));
  protected readonly tabStop = computed(() => getEventCalendarTabStop(this.days(), this.shownDate())!);

  protected readonly heading = computed(() =>
    getEventCalendarTitle(this.view(), this.shownDate(), this.options()),
  );
  protected readonly month = computed(() =>
    getEventCalendarMonth(this.events(), this.shownDate(), this.today(), this.options()),
  );
  protected readonly times = computed(() =>
    getEventCalendarTimes(
      this.events(),
      this.view() === "day" ? "day" : "week",
      this.shownDate(),
      this.today(),
      this.options(),
    ),
  );
  protected readonly agenda = computed(() =>
    getEventCalendarAgenda(this.events(), this.shownDate(), this.today(), this.options()),
  );
  protected readonly nowAt = computed(() =>
    getEventCalendarTimeOffset(this.currentTime() ?? "", this.options()),
  );

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => destroyRef.onDestroy(attachEventCalendarClock((now) => this.clock.set(now))));
    // Night is not the best place to start. Only for another view: after that, the place is the user's.
    afterRenderEffect(() => {
      this.view();
      untracked(() => {
        const box = this.host.querySelector<HTMLElement>("[data-event-scroll]");
        if (!box) return;
        const offset = getEventCalendarScrollOffset(
          this.days(),
          this.currentTime() ?? getCurrentDateTime(),
          this.options(),
        );
        const rtl = getComputedStyle(this.host).direction === "rtl";
        scrollEventCalendar(box, offset, this.days().indexOf(this.tabStop()), rtl);
      });
    });
  }

  protected label(event: CalendarEventInput): string {
    return getEventLabel(event, this.options(), this.texts());
  }

  protected time(event: CalendarEventInput, full: boolean): string {
    return full
      ? getEventTimeText(event, this.options(), this.texts())
      : getEventStartText(event, this.options());
  }

  protected hasTab(from: ISODate, until: ISODate): boolean {
    const roving = this.view() === "month" || this.view() === "week";
    return !roving || (from <= this.tabStop() && until >= this.tabStop());
  }

  protected navigate(direction: -1 | 1): void {
    this.date.set(navigateEventCalendar(this.view(), this.shownDate(), direction, this.options()));
  }

  protected chooseView([view]: readonly string[]): void {
    if (view) this.view.set(view as EventCalendarView);
  }

  protected openDay(day: ISODate): void {
    const view = this.dayView();
    this.date.set(day);
    if (view) this.view.set(view);
    this.refocus();
  }

  protected onDayKey(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    // Not the day of the button: a second key can come before the next render.
    const rtl = getComputedStyle(this.host).direction === "rtl";
    const next = getEventCalendarKeyDate(event.key, this.view(), this.tabStop(), { ...this.options(), rtl });
    if (!next) return;
    event.preventDefault();
    this.date.set(next);
    this.refocus();
  }

  protected pressSlot(event: MouseEvent, date: ISODate, timed: boolean): void {
    if (!this.selectable() || (event.target as Element).closest("button, [data-event]")) return;
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.slotPress.emit({
      date,
      ...(timed && { time: getEventCalendarSlot((event.clientY - box.top) / box.height, this.options()) }),
    });
  }

  /** After the next render: another day or view has new elements. */
  private refocus(): void {
    afterNextRender(
      () => {
        const day = this.host.querySelector<HTMLElement>(`[data-event-day="${this.shownDate()}"]`);
        (day ?? this.host.querySelector<HTMLElement>("[data-event-body]"))?.focus();
      },
      { injector: this.injector },
    );
  }
}

/** Everything needed for an event calendar, for one `imports` entry. */
export const NEXA_EVENT_CALENDAR = [NexaEventCalendar, NexaCalendarEvent] as const;
