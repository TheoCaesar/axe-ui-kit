import {
  Component,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from "@angular/core";
import {
  LISTBOX_CLEAR_ICON_PATH,
  TIME_PICKER_ICON_PATH,
  TIME_PICKER_LABELS,
  centerTimeOption,
  commitTimeText,
  createId,
  formatTime,
  getCurrentTime,
  getTimeColumnKeyAction,
  getTimeColumns,
  getTimePickerClassName,
  getTimePlaceholder,
  getTimeScrollIndex,
  isTimeAllowed,
  opensDatePicker,
  resolveOptions,
  scrollOptionIntoView,
  type FloatingPlacement,
  type ISOTime,
  type TimeColumn,
  type TimePickerLabels,
  type TimePickerView,
  type TimeRules,
} from "@nexa-ui/core";
import { NEXA_POPOVER } from "../popover/popover";
import { FIELD_FOOTER, FIELD_LABEL, NexaBoxField } from "../utils/field";
import { optionalNumber } from "../utils/floating";
import { NexaPathIcon } from "../utils/icon";

/** One list. It has the focus itself; aria-activedescendant names the chosen option. Only used inside the kit. */
@Component({
  selector: "div[nexaTimeColumn]",
  host: {
    "[class]": "'nexa-time-picker__column nexa-time-picker__column--' + column().unit",
    role: "listbox",
    tabindex: "0",
    "[attr.aria-label]": "column().label",
    "[attr.aria-activedescendant]": "selected() === -1 ? null : id + '-' + selected()",
    "(keydown)": "onKeyDown($event)",
  },
  template: `
    @for (option of column().options; track option.text; let index = $index) {
      <div
        class="nexa-time-picker__option"
        role="option"
        [id]="id + '-' + index"
        [attr.aria-selected]="option.selected"
        [attr.aria-disabled]="option.disabled ? 'true' : null"
        (click)="!option.disabled && picked.emit({ time: option.time, byKey: false })"
      >
        {{ option.text }}
      </div>
    }
  `,
})
export class NexaTimeColumn {
  readonly column = input.required<TimeColumn>({ alias: "nexaTimeColumn" });
  readonly picked = output<{ time: ISOTime; byKey: boolean }>();
  readonly done = output<void>();

  protected readonly id = createId("nexa-time");
  protected readonly selected = computed(() => this.column().options.findIndex((option) => option.selected));
  private readonly list = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    let opened = false;
    afterRenderEffect(() => {
      const selected = this.selected();
      if (opened) {
        if (selected !== -1) scrollOptionIntoView(this.list, this.list.children[selected] as HTMLElement);
        return;
      }
      opened = true;
      const index = untracked(() => getTimeScrollIndex(this.column()));
      centerTimeOption(this.list, this.list.children[index] as HTMLElement | undefined);
    });
  }

  protected onKeyDown(event: KeyboardEvent): void {
    const options = this.column().options;
    const view = this.list.ownerDocument.defaultView;
    const rtl = view?.getComputedStyle(this.list).direction === "rtl";
    const action = getTimeColumnKeyAction(event.key, options, rtl);
    if (!action) return;
    event.preventDefault();
    if (action.type === "done") this.done.emit();
    else if (action.type === "choose") this.picked.emit({ time: options[action.index]!.time, byKey: true });
    else {
      const next = action.direction === 1 ? this.list.nextElementSibling : this.list.previousElementSibling;
      (next as HTMLElement | null)?.focus();
    }
  }
}

/**
 * A text field for a time, with lists to pick it from.
 *
 *   <nexa-time-picker label="Start" step="5" [(value)]="time" />                    "09:30"
 *   <nexa-time-picker label="Appointment" view="list" min="09:00" max="17:00" />
 *
 * `nexaPrefix` on an element puts it before the text.
 */
@Component({
  selector: "nexa-time-picker",
  imports: [NexaPathIcon, NexaTimeColumn, ...NEXA_POPOVER],
  host: { "[class]": "className()" },
  template: `
    ${FIELD_LABEL}
    <div class="nexa-input__control" #control (focusout)="onLeave($event, control)">
      <span class="nexa-input__prefix"><ng-content select="[nexaPrefix]" /></span>
      <input
        #input
        type="text"
        autocomplete="off"
        class="nexa-input__native"
        [id]="ids().input"
        [value]="text()"
        [disabled]="native().disabled"
        [readOnly]="readOnly() || !typeable()"
        [required]="native().required"
        [attr.placeholder]="hint()"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-invalid]="native()['aria-invalid'] ?? null"
        [attr.aria-describedby]="describedBy()"
        (input)="typed.set(input.value)"
        (keydown)="onKeyDown($event)"
        (click)="onClick()"
        (blur)="onBlur()"
      />
      @if (clearable() && !locked() && value() !== null) {
        <button
          type="button"
          class="nexa-date-picker__clear"
          [attr.aria-label]="texts().clear"
          (click)="clear()"
        >
          <svg nexaPathIcon [d]="clearPath" />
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
        <svg nexaPathIcon [d]="clockPath" />
      </button>
    </div>
    <nexa-popover
      #popover
      size="auto"
      modal
      panelClass="nexa-time-picker__popover"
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
        <div class="nexa-time-picker__columns" #panel>
          @for (column of columns(); track column.unit) {
            <div
              [nexaTimeColumn]="column"
              [attr.data-autofocus]="$first ? '' : null"
              (picked)="choose($event.time, !$event.byKey && shouldClose())"
              (done)="open.set(false)"
            ></div>
          }
        </div>
        @if (showNow()) {
          <div class="nexa-time-picker__footer">
            <button
              type="button"
              class="nexa-time-picker__now"
              [disabled]="!nowAllowed()"
              (click)="chooseNow()"
            >
              {{ texts().now }}
            </button>
          </div>
        }
      }
    </nexa-popover>
    ${FIELD_FOOTER}
    @if (name() && value()) {
      <input type="hidden" [name]="name()" [value]="value()" [disabled]="native().disabled" />
    }
  `,
})
export class NexaTimePicker extends NexaBoxField {
  readonly clearable = input(false, { transform: booleanAttribute });
  /** First and last time that can be chosen. */
  readonly min = input<ISOTime | null>();
  readonly max = input<ISOTime | null>();
  /** Minutes between two choices. Default: 1 in columns, 30 in a list. */
  readonly step = input(undefined, { transform: optionalNumber });
  readonly showSeconds = input(false, { transform: booleanAttribute });
  /** A list for hours and one for minutes, or one list with whole times. */
  readonly view = input<TimePickerView>("columns");
  /** 12 (with AM and PM) or 24. Default: what is usual for `locale`. */
  readonly hourCycle = input<12 | 24>();
  /** Language and country, such as "nl-NL". */
  readonly locale = input<string>();
  /** Return true for times that can't be chosen, such as a lunch break. */
  readonly isTimeDisabled = input<(time: ISOTime) => boolean>();
  /** Off: a time can only be picked, not typed. */
  readonly typeable = input(true, { transform: booleanAttribute });
  /** Also open the lists with a click on the field. Always on when it isn't typeable. */
  readonly openOnClick = input(false, { transform: booleanAttribute });
  /** Close after choosing. Default: only with `view="list"`. */
  readonly closeOnSelect = input<boolean>();
  /** A button that chooses the time it is now. */
  readonly showNow = input(false, { transform: booleanAttribute });
  /** Replace texts, e.g. to translate them. */
  readonly labels = input<Partial<TimePickerLabels>>();

  // Where the lists open; the same as for <nexa-popover>.
  readonly placement = input<FloatingPlacement>("bottom-start");
  readonly offset = input<number | undefined, number | string | undefined>(4, { transform: optionalNumber });
  readonly crossOffset = input(undefined, { transform: optionalNumber });
  readonly flip = input(true, { transform: booleanAttribute });
  readonly shift = input(true, { transform: booleanAttribute });
  readonly collisionPadding = input(undefined, { transform: optionalNumber });
  readonly strategy = input<"absolute" | "fixed">();

  /** The time in 24 hours: "09:30", or "09:30:15" with seconds. Supports `[(value)]`. */
  readonly value = model<ISOTime | null>(null);
  /** Supports `[(open)]`. */
  readonly open = model(false);

  protected readonly clockPath = TIME_PICKER_ICON_PATH;
  protected readonly clearPath = LISTBOX_CLEAR_ICON_PATH;
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>("input");
  private readonly panel = viewChild<ElementRef<HTMLElement>>("panel");
  /** What is being typed; null when not typing. */
  protected readonly typed = signal<string | null>(null);
  /** Where focus goes back to; the clock button when null. */
  protected readonly opener = signal<HTMLElement | null>(null);
  /** Opened by a click in a field where one can type: leave the focus there. */
  protected readonly keepFocus = signal(false);

  private readonly rules = computed<TimeRules>(() => ({
    min: this.min(),
    max: this.max(),
    step: this.step(),
    showSeconds: this.showSeconds(),
    view: this.view(),
    hourCycle: this.hourCycle(),
    locale: this.locale(),
    isTimeDisabled: this.isTimeDisabled(),
  }));
  protected readonly texts = computed(() => resolveOptions(TIME_PICKER_LABELS, this.labels()));
  protected readonly className = computed(() => getTimePickerClassName(this.field()));
  protected readonly text = computed(() => this.typed() ?? formatTime(this.value(), this.rules()));
  protected readonly hint = computed(
    () => this.placeholder() ?? (this.typeable() ? getTimePlaceholder(this.rules()) : null),
  );
  protected readonly columns = computed(() => getTimeColumns(this.value(), this.rules(), this.labels()));
  protected readonly shouldClose = computed(() => this.closeOnSelect() ?? this.view() === "list");

  focus(): void {
    this.input().nativeElement.focus();
  }

  clear(): void {
    this.change(null);
    this.focus();
  }

  writeValue(value: unknown): void {
    this.typed.set(null);
    this.value.set(typeof value === "string" && value ? value : null);
  }

  /** Not a signal: the clock goes on without telling us. */
  protected nowAllowed(): boolean {
    return isTimeAllowed(getCurrentTime(this.rules()), this.rules());
  }

  protected chooseNow(): void {
    this.choose(getCurrentTime(this.rules()), this.shouldClose());
  }

  protected choose(time: ISOTime, close: boolean): void {
    this.change(time);
    if (close) this.open.set(false);
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (event.defaultPrevented || this.locked()) return;
    if (opensDatePicker(event, this.typeable())) {
      event.preventDefault();
      this.commit();
      if (this.open()) this.panel()?.nativeElement.querySelector<HTMLElement>("[data-autofocus]")?.focus();
      else this.openFrom(event.target as HTMLElement, true);
    } else if (event.key === "Enter" && this.typed() !== null) {
      // First make it the value; the next Enter sends the form.
      event.preventDefault();
      this.commit();
    }
  }

  protected onClick(): void {
    if (this.openOnClick() || !this.typeable()) this.openFrom(this.input().nativeElement, !this.typeable());
  }

  protected onBlur(): void {
    // Switching to another window also blurs, but the element stays active.
    const input = this.input().nativeElement;
    if (input.ownerDocument.activeElement === input) return;
    // Not a time: back to what it was.
    if (!this.commit()) this.typed.set(null);
  }

  protected onLeave(event: FocusEvent, control: HTMLElement): void {
    const next = event.relatedTarget as Node | null;
    const target = event.target as HTMLElement;
    if (control.contains(next) || target.ownerDocument.activeElement === target) return;
    if (this.panel()?.nativeElement.parentElement?.contains(next)) return;
    this.onTouched();
    if (this.open() && this.keepFocus()) this.open.set(false);
  }

  private openFrom(opener: HTMLElement, focusList: boolean): void {
    if (this.locked() || this.open()) return;
    this.opener.set(opener);
    this.keepFocus.set(!focusList);
    this.open.set(true);
  }

  private change(time: ISOTime | null): void {
    this.typed.set(null);
    if (time === this.value()) return;
    this.value.set(time);
    this.onChange(time);
  }

  /** Turns typed text into the value. False when it isn't an allowed time. */
  private commit(): boolean {
    const typed = this.typed();
    if (typed === null) return true;
    const result = commitTimeText(typed, this.rules());
    if (result.ignore) return false;
    this.change(result.value);
    return true;
  }
}
