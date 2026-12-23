import {
  Component,
  type ElementRef,
  booleanAttribute,
  computed,
  contentChild,
  input,
  model,
  signal,
  viewChild,
} from "@angular/core";
import {
  CALENDAR_ICON_PATH,
  CALENDAR_LOCALE,
  DATE_PICKER_LABELS,
  LISTBOX_CLEAR_ICON_PATH,
  commitDateText,
  createId,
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
  type CalendarLabels,
  type CalendarSize,
  type DatePickerLabels,
  type DatePickerOptions,
  type DatePreset,
  type DateRangePresetName,
  type FloatingPlacement,
  type ISODate,
  type InputSize,
  type InputVariant,
} from "@nexa-ui/core";
import { NexaCalendar, NexaCalendarDay, NexaCalendarInputs } from "../calendar/calendar";
import { NEXA_POPOVER } from "../popover/popover";
import { optionalNumber } from "../utils/floating";

/** Shared with the DateRangePicker, which is the same field with other defaults. */
export const DATE_PICKER_TEMPLATE = `
  @if (label()) {
    <label class="nexa-input__label" [id]="ids().label" [attr.for]="ids().input">
      {{ label() }}
      @if (field().required) {
        <span class="nexa-input__required" aria-hidden="true">*</span>
      }
    </label>
  }
  <div class="nexa-input__control" #control (focusout)="onLeave($event, control)">
    <span class="nexa-input__prefix"><ng-content select="[nexaPrefix]" /></span>
    @for (item of inputs(); track $index) {
      @if ($index === 1) {
        <span class="nexa-date-picker__separator" aria-hidden="true">–</span>
      }
      <input
        type="text"
        autocomplete="off"
        class="nexa-input__native"
        [id]="item.id"
        [value]="item.text"
        [disabled]="native().disabled"
        [readOnly]="readOnly() || !canType()"
        [required]="native().required"
        [attr.placeholder]="hint()"
        [attr.aria-label]="item.label"
        [attr.aria-labelledby]="item.labelledBy"
        [attr.aria-invalid]="native()['aria-invalid'] ?? null"
        [attr.aria-describedby]="native()['aria-describedby'] ?? null"
        (input)="onType($event, $index)"
        (keydown)="onKeyDown($event, $index)"
        (click)="onClick($event)"
        (blur)="onBlur($event, $index)"
      />
    }
    @if (clearVisible()) {
      <button
        type="button"
        class="nexa-date-picker__clear"
        [attr.aria-label]="texts().clear"
        (click)="clear()"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path [attr.d]="clearPath" />
        </svg>
      </button>
    }
    <button
      type="button"
      class="nexa-date-picker__toggle"
      [attr.aria-label]="texts().open"
      [disabled]="locked()"
      [nexaPopoverTrigger]="popover"
      (click)="opener.set(null); keepFocus.set(false)"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path [attr.d]="calendarPath" />
      </svg>
    </button>
  </div>
  <nexa-popover
    #popover
    size="auto"
    modal
    panelClass="nexa-date-picker__popover"
    [(open)]="open"
    [ariaLabel]="texts().open"
    [anchor]="control"
    [insideElements]="[control]"
    [finalFocus]="opener()"
    [focusOnOpen]="!keepFocus()"
    [placement]="placement()"
    [offset]="offset()"
    [crossOffset]="crossOffset()"
    [flip]="flip()"
    [shift]="shift()"
    [collisionPadding]="collisionPadding()"
    [strategy]="strategy()"
  >
    @if (open()) {
      <div class="nexa-date-picker__panel" #panel>
        @if (presetItems().length > 0) {
          <div class="nexa-date-picker__presets" role="group" [attr.aria-label]="texts().presets">
            @for (item of presetItems(); track item.preset.label) {
              <button
                type="button"
                class="nexa-date-picker__preset"
                [attr.aria-pressed]="item.active"
                [disabled]="item.disabled"
                (click)="choosePreset(item.preset)"
              >
                {{ item.preset.label }}
              </button>
            }
          </div>
        }
        <nexa-calendar
          focusOnOpen
          [mode]="mode()"
          [value]="value()"
          (valueChange)="change(toDates($event))"
          [min]="min()"
          [max]="max()"
          [isDateDisabled]="isDateDisabled()"
          [locale]="locale()"
          [firstDayOfWeek]="firstDayOfWeek()"
          [numberOfMonths]="numberOfMonths()"
          [showOutsideDays]="showOutsideDays()"
          [fixedWeeks]="fixedWeeks()"
          [showWeekNumbers]="showWeekNumbers()"
          [showToday]="showToday()"
          [minDays]="minDays()"
          [maxDays]="maxDays()"
          [maxSelected]="maxSelected()"
          [today]="today()"
          [defaultMonth]="defaultMonth()"
          [size]="calendarSize()"
          [labels]="calendarLabels()"
          [dayTemplate]="dayTemplate()?.template"
          (monthChange)="monthChange.emit($event)"
          (completed)="shouldClose() && close()"
        />
      </div>
    }
  </nexa-popover>
  @if (showError()) {
    <div class="nexa-input__footer">
      <p class="nexa-input__error" [id]="ids().error">{{ errorText() }}</p>
    </div>
  } @else if (helperText()) {
    <div class="nexa-input__footer">
      <p class="nexa-input__helper" [id]="ids().helper">{{ helperText() }}</p>
    </div>
  }
  @if (name()) {
    @for (value of form().values; track value) {
      <input type="hidden" [name]="name()" [value]="value" [disabled]="native().disabled" />
    }
    @if (form().end; as end) {
      <input
        type="hidden"
        [name]="endName() ?? name() + 'End'"
        [value]="end"
        [disabled]="native().disabled"
      />
    }
  }
`;

/**
 * A text field for a date, with a calendar to pick it from.
 *
 *   <nexa-date-picker label="Birthday" [(value)]="date" />                         "2026-12-22"
 *   <nexa-date-picker label="Stay" mode="range" [formControl]="stayControl" />     { start, end }
 *
 * `nexaPrefix` on an element puts it before the text.
 */
@Component({
  selector: "nexa-date-picker",
  imports: [NexaCalendar, ...NEXA_POPOVER],
  host: { "[class]": "className()" },
  template: DATE_PICKER_TEMPLATE,
})
export class NexaDatePicker extends NexaCalendarInputs {
  readonly variant = input<InputVariant>();
  readonly size = input<InputSize>();
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly clearable = input(false, { transform: booleanAttribute });
  readonly fullWidth = input(false, { transform: booleanAttribute });

  readonly label = input<string>();
  readonly helperText = input<string>();
  /** Shown instead of the helper text while the field is invalid. */
  readonly errorText = input<string>();
  /** Default: how a date is typed in `locale`, such as MM/DD/YYYY. */
  readonly placeholder = input<string>();
  /** Accessible name when there is no visible label. */
  readonly ariaLabel = input<string>();
  /** Id for the (first) text field; generated when not given. */
  readonly inputId = input<string>();
  /** Name for plain HTML forms. */
  readonly name = input<string>();
  /** With mode "range": form name of the end date. Default: `name` + "End". */
  readonly endName = input<string>();

  /** How dates look in the field: `{ dateStyle: "medium" }`. Default: 12/22/2026, in the order of `locale`. */
  readonly format = input<Intl.DateTimeFormatOptions>();
  /** Off: dates can only be picked, not typed. */
  readonly typeable = input(true, { transform: booleanAttribute });
  /** Also open the calendar with a click on the field. Always on when it isn't typeable. */
  readonly openOnClick = input(false, { transform: booleanAttribute });
  /** Close after choosing. Default: true, except with mode "multiple". */
  readonly closeOnSelect = input<boolean>();
  /** Ready-made choices next to the calendar. With mode "range" also by name: "last7Days". */
  readonly presets = input<readonly (DatePreset | DateRangePresetName)[]>([]);
  /** Replace the texts of the ones given by name. */
  readonly presetLabels = input<Partial<Record<DateRangePresetName, string>>>();
  /** With mode "multiple": name at most this many dates in the field, then "& 2 more". */
  readonly maxShown = input(undefined, { transform: optionalNumber });
  /** Texts of the field. */
  readonly labels = input<Partial<DatePickerLabels>>();
  /** Texts of the calendar. */
  readonly calendarLabels = input<Partial<CalendarLabels>>();
  readonly calendarSize = input<CalendarSize>();

  // Where the calendar opens; the same as for <nexa-popover>.
  readonly placement = input<FloatingPlacement>("bottom-start");
  readonly offset = input(4, { transform: optionalNumber });
  readonly crossOffset = input(undefined, { transform: optionalNumber });
  readonly flip = input(true, { transform: booleanAttribute });
  readonly shift = input(true, { transform: booleanAttribute });
  readonly collisionPadding = input(undefined, { transform: optionalNumber });
  readonly strategy = input<"absolute" | "fixed">();

  /** Supports `[(open)]`. */
  readonly open = model(false);

  protected readonly calendarPath = CALENDAR_ICON_PATH;
  protected readonly clearPath = LISTBOX_CLEAR_ICON_PATH;
  protected readonly toDates = toCalendarDates;
  protected readonly dayTemplate = contentChild(NexaCalendarDay);
  private readonly control = viewChild.required<ElementRef<HTMLElement>>("control");
  private readonly panel = viewChild<ElementRef<HTMLElement>>("panel");
  private readonly baseId = createId("nexa-date-picker");
  /** What is being typed in each field; null when not typing. */
  private readonly typed = signal<readonly (string | null)[]>([null, null]);
  /** A period of which only one end has been typed. */
  private readonly partial = signal<readonly (ISODate | null)[] | null>(null);
  /** Where focus goes back to; the calendar button when null. */
  protected readonly opener = signal<HTMLElement | null>(null);
  /** Opened by a click in a field where one can type: leave the focus there. */
  protected readonly keepFocus = signal(false);

  protected readonly ids = computed(() => {
    const ids = getInputIds(this.baseId);
    return { ...ids, input: this.inputId() ?? ids.input };
  });
  protected readonly texts = computed(() => resolveOptions(DATE_PICKER_LABELS, this.labels()));
  protected readonly canType = computed(() =>
    isDatePickerTypeable({ mode: this.mode(), typeable: this.typeable() }),
  );
  protected readonly field = computed<DatePickerOptions>(() => ({
    variant: this.variant(),
    size: this.size(),
    disabled: this.disabled() || this.formDisabled(),
    readOnly: this.readOnly(),
    required: this.required() || this.controlRequired(),
    invalid: this.invalid() || this.controlInvalid(),
    clearable: this.clearable(),
    fullWidth: this.fullWidth(),
  }));
  private readonly parts = computed(() => ({
    helperText: !!this.helperText(),
    errorText: !!this.errorText(),
  }));
  protected readonly className = computed(() =>
    getDatePickerClassName({ ...this.field(), mode: this.mode(), typeable: this.typeable() }),
  );
  protected readonly native = computed(() =>
    getInputNativeAttributes(this.field(), this.ids(), this.parts()),
  );
  protected readonly showError = computed(() => showsInputError(this.field(), this.parts()));
  protected readonly locked = computed(() => !!this.field().disabled || this.readOnly());
  protected readonly shouldClose = computed(() => this.closeOnSelect() ?? this.mode() !== "multiple");
  protected readonly hint = computed(
    () => this.placeholder() ?? (this.canType() ? getDatePlaceholder(this.usedLocale()) : null),
  );
  private readonly usedLocale = computed(() => this.locale() ?? CALENDAR_LOCALE);
  private readonly fields = computed(() => this.partial() ?? this.dates());
  protected readonly clearVisible = computed(
    () => this.clearable() && !this.locked() && this.fields().some(Boolean),
  );
  protected readonly form = computed(() => getDatePickerFormValues(this.mode(), this.dates()));
  protected readonly inputs = computed(() => {
    const { input: firstId, label: labelId } = this.ids();
    const label = this.label();
    const name = this.ariaLabel();
    return getDatePickerTexts(
      this.mode(),
      this.fields(),
      this.usedLocale(),
      this.format(),
      this.maxShown(),
      this.texts().more,
    ).map((text, index) => {
      const id = index === 0 ? firstId : `${this.baseId}-end`;
      // Two fields share one label: "Stay Start date".
      const own = this.mode() !== "range" ? null : index === 0 ? this.texts().start : this.texts().end;
      return {
        id,
        text: this.typed()[index] ?? text,
        label: own ? (!label && name ? `${name} ${own}` : own) : label ? null : (name ?? null),
        labelledBy: own && label ? `${labelId} ${id}` : null,
      };
    });
  });
  protected readonly presetItems = computed(() =>
    resolveDatePresets(this.presets(), {
      locale: this.usedLocale(),
      firstDayOfWeek: this.firstDayOfWeek(),
      today: this.today(),
      labels: this.presetLabels(),
    }).map((preset) => ({
      preset,
      active: isPresetActive(preset, this.dates(), this.calendarOptions()),
      disabled: getPresetDates(preset, this.calendarOptions()) === null,
    })),
  );

  focus(): void {
    this.control().nativeElement.querySelector("input")?.focus();
  }

  show(): void {
    this.openFrom(null, true);
  }

  close(): void {
    this.open.set(false);
  }

  clear(): void {
    this.change([]);
    this.focus();
  }

  override writeValue(value: unknown): void {
    super.writeValue(value);
    this.partial.set(null);
    this.typed.set([null, null]);
  }

  protected change(dates: readonly ISODate[]): void {
    this.partial.set(null);
    this.typed.set([null, null]);
    this.setDates(dates);
  }

  protected choosePreset(preset: DatePreset): void {
    const dates = getPresetDates(preset, this.calendarOptions());
    if (!dates) return;
    this.change(dates);
    if (this.shouldClose()) this.close();
  }

  protected onType(event: Event, index: number): void {
    const text = (event.target as HTMLInputElement).value;
    this.typed.update((typed) => typed.map((other, i) => (i === index ? text : other)));
  }

  protected onKeyDown(event: KeyboardEvent, index: number): void {
    if (event.defaultPrevented || this.locked()) return;
    if (opensDatePicker(event, this.canType())) {
      event.preventDefault();
      this.commit(index);
      if (this.open()) this.panel()?.nativeElement.querySelector<HTMLElement>("[data-autofocus]")?.focus();
      else this.openFrom(event.target as HTMLElement, true);
    } else if (event.key === "Enter" && this.typed()[index] != null) {
      // First make it the value; the next Enter sends the form.
      event.preventDefault();
      this.commit(index);
    }
  }

  protected onClick(event: Event): void {
    if (this.openOnClick() || !this.canType()) this.openFrom(event.target as HTMLElement, !this.canType());
  }

  protected onBlur(event: FocusEvent, index: number): void {
    // Switching to another window also blurs, but the element stays active.
    const input = event.target as HTMLElement;
    if (input.ownerDocument.activeElement === input) return;
    // Not a date: back to what it was.
    if (!this.commit(index)) this.typed.set([null, null]);
  }

  protected onLeave(event: FocusEvent, control: HTMLElement): void {
    const next = event.relatedTarget as Node | null;
    const target = event.target as HTMLElement;
    if (control.contains(next) || target.ownerDocument.activeElement === target) return;
    if (this.panel()?.nativeElement.parentElement?.contains(next)) return;
    this.partial.set(null);
    this.onTouched();
    if (this.open() && this.keepFocus()) this.close();
  }

  private openFrom(opener: HTMLElement | null, focusCalendar: boolean): void {
    if (this.locked() || this.open()) return;
    this.opener.set(opener);
    this.keepFocus.set(!focusCalendar);
    this.open.set(true);
  }

  /** Turns typed text into the value. False when it isn't an allowed date. */
  private commit(index: number): boolean {
    const text = this.typed()[index];
    if (text == null) return true;
    const options = { ...this.calendarOptions(), locale: this.usedLocale() };
    const result = commitDateText(text, index, this.fields(), options);
    if (result.type === "ignore") return false;
    if (result.type === "change") this.change(result.dates);
    else {
      this.partial.set(result.dates);
      this.typed.update((typed) => typed.map((other, i) => (i === index ? null : other)));
    }
    return true;
  }
}
