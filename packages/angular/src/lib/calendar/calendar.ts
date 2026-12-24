import { NgTemplateOutlet } from "@angular/common";
import {
  Component,
  Directive,
  ElementRef,
  Injector,
  TemplateRef,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  linkedSignal,
  model,
  output,
  untracked,
} from "@angular/core";
import {
  CALENDAR_FOCUSED_SELECTOR,
  CALENDAR_LABELS,
  CALENDAR_NEXT_ICON_PATH,
  CALENDAR_PREVIOUS_ICON_PATH,
  canNavigateCalendar,
  chooseCalendarDate,
  chooseCalendarPeriod,
  createCalendarState,
  createId,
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
  type CalendarLabels,
  type CalendarMode,
  type CalendarOptions,
  type CalendarSize,
  type CalendarState,
  type ISODate,
} from "@nexa-ui/core";
import { NexaFormControl } from "../utils/form-control";
import { optionalNumber } from "../utils/floating";

/**
 * Draws the inside of a day your own way, in <nexa-calendar> or <nexa-date-picker>:
 * `<ng-template nexaCalendarDay let-day>{{ day.text }} <small>€40</small></ng-template>`
 */
@Directive({ selector: "ng-template[nexaCalendarDay]" })
export class NexaCalendarDay {
  /** @internal */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** The inputs that Calendar and DatePicker share. */
@Directive()
export abstract class NexaCalendarInputs extends NexaFormControl {
  /** Choose one date, several, or a period. Decides the shape of `value`. */
  readonly mode = input<CalendarMode>("single");
  /** First and last date that can be chosen. */
  readonly min = input<ISODate | null>();
  readonly max = input<ISODate | null>();
  /** Return true for days that can't be chosen, such as weekends. */
  readonly isDateDisabled = input<(date: ISODate) => boolean>();
  /** Language and country for names and order, such as "nl-NL". */
  readonly locale = input<string>();
  /** 0 = Sunday … 6 = Saturday. Default: what is usual for `locale`. */
  readonly firstDayOfWeek = input(undefined, { transform: optionalNumber });
  /** Months next to each other. */
  readonly numberOfMonths = input(undefined, { transform: optionalNumber });
  /** Fill the first and last week with days of the months around it. Default: with one month only. */
  readonly showOutsideDays = input<boolean>();
  /** Always six weeks, so the height never changes. */
  readonly fixedWeeks = input(false, { transform: booleanAttribute });
  readonly showWeekNumbers = input(false, { transform: booleanAttribute });
  /** A button that goes to today, and in single mode chooses it. */
  readonly showToday = input(false, { transform: booleanAttribute });
  /** With mode "range": the shortest and longest period, in days. */
  readonly minDays = input(undefined, { transform: optionalNumber });
  readonly maxDays = input(undefined, { transform: optionalNumber });
  /** With mode "multiple": no more than this many. */
  readonly maxSelected = input(undefined, { transform: optionalNumber });
  /** What counts as today. Default: the user's clock. */
  readonly today = input<ISODate>();
  /** Month to start with when nothing is chosen: any date in it. */
  readonly defaultMonth = input<ISODate>();
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Can be looked through, not changed. */
  readonly readOnly = input(false, { transform: booleanAttribute });
  /** A border around it, with some space. */
  readonly bordered = input(false, { transform: booleanAttribute });

  /** "2026-12-22", a list of dates, or `{ start, end }`, depending on `mode`. Supports `[(value)]`. */
  // `any`: the type depends on `mode`, which a template can't express.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly value = model<any>(null);
  /** Another month came on screen; gives its first day. For loading events or prices. */
  readonly monthChange = output<ISODate>();

  protected readonly dates = computed(() => toCalendarDates(this.value()));
  protected readonly calendarOptions = computed<CalendarOptions>(() => ({
    mode: this.mode(),
    min: this.min(),
    max: this.max(),
    isDateDisabled: this.isDateDisabled(),
    locale: this.locale(),
    firstDayOfWeek: this.firstDayOfWeek(),
    numberOfMonths: this.numberOfMonths(),
    showOutsideDays: this.showOutsideDays(),
    minDays: this.minDays(),
    maxDays: this.maxDays(),
    maxSelected: this.maxSelected(),
    today: this.today(),
    fixedWeeks: this.fixedWeeks(),
  }));

  /** Stores a change made by the user. */
  protected setDates(dates: readonly ISODate[]): void {
    if (dates.join() === this.dates().join()) return;
    const value = fromCalendarDates(this.mode(), dates);
    this.value.set(value);
    this.onChange(value);
  }

  writeValue(value: unknown): void {
    this.value.set(value);
  }
}

/**
 * Pick a day, several days or a period from a calendar that is always visible.
 * Dates are strings such as "2026-12-22". For a text field use <nexa-date-picker>.
 *
 *   <nexa-calendar [(value)]="day" />
 *   <nexa-calendar mode="range" numberOfMonths="2" [(value)]="stay" />      stay = { start, end }
 */
@Component({
  selector: "nexa-calendar",
  imports: [NgTemplateOutlet],
  host: {
    role: "group",
    "[class]": "className()",
    "[attr.aria-label]": "ariaLabel() ?? texts().calendar",
    "(focusout)": "onFocusOut($event)",
  },
  template: `
    <div class="nexa-calendar__header">
      <button
        type="button"
        class="nexa-calendar__nav"
        [attr.aria-label]="navLabels().previous"
        [attr.aria-disabled]="canGoBack() ? null : 'true'"
        (click)="navigate(-1)"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path [attr.d]="previousPath" />
        </svg>
      </button>
      <div class="nexa-calendar__titles" aria-live="polite">
        @for (title of titles(); track $index) {
          @if (title.action === null) {
            <span class="nexa-calendar__title" [id]="titleId($index)">{{ title.text }}</span>
          } @else {
            <button
              type="button"
              class="nexa-calendar__title"
              [id]="titleId($index)"
              [attr.aria-label]="title.text + ', ' + title.action"
              [disabled]="options().disabled"
              (click)="zoomOut($index)"
            >
              {{ title.text }}
            </button>
          }
        }
      </div>
      <button
        type="button"
        class="nexa-calendar__nav"
        [attr.aria-label]="navLabels().next"
        [attr.aria-disabled]="canGoForward() ? null : 'true'"
        (click)="navigate(1)"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path [attr.d]="nextPath" />
        </svg>
      </button>
    </div>
    @if (state().view === "days") {
      <div class="nexa-calendar__months" (keydown)="onKeyDown($event)" (pointerleave)="hover(null)">
        @for (month of months(); track month.month) {
          <table
            class="nexa-calendar__grid"
            role="grid"
            [attr.aria-labelledby]="titleId($index)"
            [attr.data-title]="titles()[$index]?.text"
            [attr.aria-multiselectable]="mode() === 'single' ? null : 'true'"
            [attr.aria-readonly]="readOnly() ? 'true' : null"
          >
            <thead>
              <tr>
                @if (showWeekNumbers()) {
                  <th scope="col" class="nexa-calendar__weekday">{{ texts().week }}</th>
                }
                @for (day of weekdays(); track day.long) {
                  <th scope="col" class="nexa-calendar__weekday" [attr.aria-label]="day.long">
                    {{ day.short }}
                  </th>
                }
              </tr>
            </thead>
            <tbody>
              @for (week of month.weeks; track week.key) {
                <tr>
                  @if (showWeekNumbers()) {
                    <th scope="row" class="nexa-calendar__week-number" [attr.aria-label]="week.label">
                      {{ week.number }}
                    </th>
                  }
                  @for (item of week.days; track item.day.date) {
                    <td
                      class="nexa-calendar__cell"
                      [attr.role]="item.cell.role"
                      [attr.aria-selected]="item.cell['aria-selected'] ?? null"
                      [attr.data-in-range]="item.cell['data-in-range'] ?? null"
                      [attr.data-range-start]="item.cell['data-range-start'] ?? null"
                      [attr.data-range-end]="item.cell['data-range-end'] ?? null"
                      [attr.data-preview]="item.cell['data-preview'] ?? null"
                    >
                      @if (!item.day.hidden) {
                        <button
                          type="button"
                          class="nexa-calendar__day"
                          [attr.tabindex]="item.button.tabIndex"
                          [attr.aria-label]="item.button['aria-label']"
                          [attr.aria-disabled]="item.button['aria-disabled'] ?? null"
                          [attr.aria-current]="item.button['aria-current'] ?? null"
                          [attr.data-selected]="item.button['data-selected'] ?? null"
                          [attr.data-outside]="item.button['data-outside'] ?? null"
                          [attr.data-autofocus]="focusOnOpen() && item.day.focused ? '' : null"
                          (click)="chooseDay(item.day.date)"
                          (pointerenter)="hover(item.day.date)"
                        >
                          @if (template(); as custom) {
                            <ng-container
                              [ngTemplateOutlet]="custom"
                              [ngTemplateOutletContext]="{ $implicit: item.day }"
                            />
                          } @else {
                            {{ item.day.text }}
                          }
                        </button>
                      }
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
        }
      </div>
    } @else {
      <div
        class="nexa-calendar__periods"
        role="grid"
        [attr.aria-labelledby]="titleId(0)"
        (keydown)="onKeyDown($event)"
      >
        @for (row of periods(); track row[0]!.period.date) {
          <div class="nexa-calendar__period-row" role="row">
            @for (item of row; track item.period.date) {
              <div
                class="nexa-calendar__period-cell"
                role="gridcell"
                [attr.aria-selected]="item.period.selected"
              >
                <button
                  type="button"
                  class="nexa-calendar__period"
                  [attr.tabindex]="item.button.tabIndex"
                  [attr.aria-label]="item.button['aria-label']"
                  [attr.aria-disabled]="item.button['aria-disabled'] ?? null"
                  [attr.aria-current]="item.button['aria-current'] ?? null"
                  [attr.data-selected]="item.button['data-selected'] ?? null"
                  (click)="choosePeriod(item.period.date)"
                >
                  {{ item.period.text }}
                </button>
              </div>
            }
          </div>
        }
      </div>
    }
    @if (showToday()) {
      <div class="nexa-calendar__footer">
        <button
          type="button"
          class="nexa-calendar__today"
          [disabled]="options().disabled"
          (click)="chooseToday()"
        >
          {{ texts().today }}
        </button>
      </div>
    }
  `,
})
export class NexaCalendar extends NexaCalendarInputs {
  readonly size = input<CalendarSize>();
  /** Replace texts, e.g. to translate them. Names of days and months come from `locale`. */
  readonly labels = input<Partial<CalendarLabels>>();
  readonly ariaLabel = input<string>();
  /** Give the focused day focus when the popover or dialog around the calendar opens. */
  readonly focusOnOpen = input(false, { transform: booleanAttribute });
  /** Another way to pass the template of `nexaCalendarDay`. */
  readonly dayTemplate = input<TemplateRef<unknown>>();
  /** The choice is complete, also when it is the same as before. */
  readonly completed = output<void>();

  protected readonly previousPath = CALENDAR_PREVIOUS_ICON_PATH;
  protected readonly nextPath = CALENDAR_NEXT_ICON_PATH;
  private readonly baseId = createId("nexa-calendar");
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly projectedDay = contentChild(NexaCalendarDay);
  /** The last choice made in here, to tell it from a new value from outside. */
  private ownKey: string | null = null;

  protected readonly options = computed<CalendarOptions>(() => ({
    ...this.calendarOptions(),
    size: this.size(),
    disabled: this.disabled() || this.formDisabled(),
    readOnly: this.readOnly(),
    bordered: this.bordered(),
  }));
  protected readonly state = linkedSignal<string, CalendarState>({
    source: () => this.dates().join(),
    computation: (key, previous) =>
      untracked(() => {
        const dates = this.dates();
        const options = this.options();
        if (!previous) return createCalendarState(dates, options, this.defaultMonth());
        const state = previous.value;
        const isOwn = key === this.ownKey;
        if (isOwn || dates[0] === undefined || dates.includes(state.focused)) return state;
        return { ...showCalendarDate(state, dates[0], options), start: null };
      }),
  });

  protected readonly className = computed(() => getCalendarClassName(this.options()));
  protected readonly texts = computed(() => resolveOptions(CALENDAR_LABELS, this.labels()));
  protected readonly navLabels = computed(() => getCalendarNavLabels(this.state().view, this.labels()));
  protected readonly canGoBack = computed(() => canNavigateCalendar(this.state(), -1, this.options()));
  protected readonly canGoForward = computed(() => canNavigateCalendar(this.state(), 1, this.options()));
  protected readonly titles = computed(() => getCalendarTitles(this.state(), this.options(), this.labels()));
  protected readonly weekdays = computed(() => getCalendarWeekdays(this.options()));
  protected readonly template = computed(() => this.dayTemplate() ?? this.projectedDay()?.template);
  protected readonly months = computed(() =>
    getCalendarMonths(this.state(), this.dates(), this.options(), this.labels()).map((month) => ({
      ...month,
      weeks: month.weeks.map((week) => ({
        ...week,
        key: week.days[0]!.date,
        days: week.days.map((day) => ({
          day,
          cell: getCalendarCellAttributes(day),
          button: getCalendarButtonAttributes(day),
        })),
      })),
    })),
  );
  protected readonly periods = computed(() =>
    getCalendarPeriods(this.state(), this.dates(), this.options()).map((row) =>
      row.map((period) => ({ period, button: getCalendarButtonAttributes(period) })),
    ),
  );

  protected titleId(index: number): string {
    return `${this.baseId}-title-${index}`;
  }

  protected navigate(direction: -1 | 1): void {
    this.update(navigateCalendar(this.state(), direction, this.options()));
  }

  protected zoomOut(index: number): void {
    this.update(zoomOutCalendar(this.state(), index), true);
  }

  protected choosePeriod(date: ISODate): void {
    this.update(chooseCalendarPeriod(this.state(), date, this.options()), true);
  }

  protected chooseDay(date: ISODate): void {
    this.apply(chooseCalendarDate(this.state(), this.dates(), date, this.options()), true);
  }

  protected chooseToday(): void {
    this.apply(goToToday(this.state(), this.dates(), this.options()), false);
  }

  protected hover(date: ISODate | null): void {
    const state = this.state();
    if (state.start !== null && state.hovered !== date) this.state.set({ ...state, hovered: date });
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const view = this.host.ownerDocument.defaultView;
    const rtl = view?.getComputedStyle(this.host).direction === "rtl";
    const next = getCalendarKeyState(this.state(), event, this.options(), rtl);
    if (!next) return;
    event.preventDefault();
    this.update(next, true);
  }

  protected onFocusOut(event: FocusEvent): void {
    if (!this.host.contains(event.relatedTarget as Node | null)) this.onTouched();
  }

  private apply(choice: CalendarChoice, focus: boolean): void {
    this.ownKey = choice.dates.join();
    this.update(choice.state, focus);
    this.setDates(choice.dates);
    if (choice.done) this.completed.emit();
  }

  private update(next: CalendarState, focus = false): void {
    const { month } = this.state();
    this.state.set(next);
    if (next.month !== month) this.monthChange.emit(next.month);
    if (!focus) return;
    afterNextRender(() => this.host.querySelector<HTMLElement>(CALENDAR_FOCUSED_SELECTOR)?.focus(), {
      injector: this.injector,
    });
  }
}
