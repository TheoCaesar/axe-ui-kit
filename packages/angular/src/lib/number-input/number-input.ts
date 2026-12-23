import {
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  signal,
  viewChild,
} from "@angular/core";
import {
  NUMBER_INPUT_DOWN_ICON_PATH,
  NUMBER_INPUT_LABELS,
  NUMBER_INPUT_MINUS_ICON_PATH,
  NUMBER_INPUT_PLUS_ICON_PATH,
  NUMBER_INPUT_UP_ICON_PATH,
  attachNumberWheel,
  attachStepButton,
  canStepNumber,
  clampNumber,
  commitNumberText,
  formatNumber,
  getNumberInputAttributes,
  getNumberInputClassName,
  getNumberInputKeyAction,
  resolveOptions,
  stepNumber,
  type NumberInputButtons,
  type NumberInputLabels,
  type NumberInputRules,
} from "@nexa-ui/core";
import { FIELD_FOOTER, FIELD_LABEL, NexaBoxField } from "../utils/field";
import { optionalNumber } from "../utils/floating";
import { NexaPathIcon } from "../utils/icon";

/** Steps on a press, and keeps going while held. Only used inside the kit. */
@Directive({ selector: "button[nexaStepButton]" })
export class NexaStepButton {
  /** Returns false when it can't go further. */
  readonly step = input.required<() => boolean>({ alias: "nexaStepButton" });

  constructor() {
    const button = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    inject(DestroyRef).onDestroy(attachStepButton(button, () => this.step()()));
  }
}

/**
 * A field for a number, with buttons and arrow keys to step.
 *
 *   <nexa-number-input label="Guests" min="1" max="12" [(value)]="guests" />
 *   <nexa-number-input label="Price" locale="nl-NL" [format]="{ style: 'currency', currency: 'EUR' }" />
 *
 * `nexaPrefix` and `nexaSuffix` put something before or after the number.
 */
@Component({
  selector: "nexa-number-input",
  imports: [NexaPathIcon, NexaStepButton],
  host: { "[class]": "className()" },
  template: `
    ${FIELD_LABEL}
    <div class="nexa-input__control">
      @if (buttons() === "sides") {
        <button
          type="button"
          tabindex="-1"
          class="nexa-number-input__step nexa-number-input__step--decrease"
          [nexaStepButton]="decrease"
          [attr.aria-label]="texts().decrease"
          [disabled]="!canDecrease()"
        >
          <svg nexaPathIcon [d]="minusPath" />
        </button>
      }
      <span class="nexa-input__prefix"><ng-content select="[nexaPrefix]" /></span>
      <input
        #input
        type="text"
        autocomplete="off"
        class="nexa-input__native"
        [id]="ids().input"
        [value]="text()"
        [disabled]="native().disabled"
        [readOnly]="native().readOnly"
        [required]="native().required"
        [attr.role]="spin().role"
        [attr.inputmode]="spin().inputMode"
        [attr.aria-valuenow]="spin()['aria-valuenow'] ?? null"
        [attr.aria-valuemin]="spin()['aria-valuemin'] ?? null"
        [attr.aria-valuemax]="spin()['aria-valuemax'] ?? null"
        [attr.aria-valuetext]="spin()['aria-valuetext'] ?? null"
        [attr.aria-invalid]="native()['aria-invalid'] ?? null"
        [attr.aria-describedby]="describedBy()"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.placeholder]="placeholder() ?? null"
        (input)="typed.set(input.value)"
        (keydown)="onKeyDown($event)"
        (blur)="onBlur()"
      />
      <span class="nexa-input__suffix"><ng-content select="[nexaSuffix]" /></span>
      @if (buttons() === "stacked") {
        <span class="nexa-number-input__steps">
          <button
            type="button"
            tabindex="-1"
            class="nexa-number-input__step nexa-number-input__step--increase"
            [nexaStepButton]="increase"
            [attr.aria-label]="texts().increase"
            [disabled]="!canIncrease()"
          >
            <svg nexaPathIcon [d]="upPath" />
          </button>
          <button
            type="button"
            tabindex="-1"
            class="nexa-number-input__step nexa-number-input__step--decrease"
            [nexaStepButton]="decrease"
            [attr.aria-label]="texts().decrease"
            [disabled]="!canDecrease()"
          >
            <svg nexaPathIcon [d]="downPath" />
          </button>
        </span>
      }
      @if (buttons() === "sides") {
        <button
          type="button"
          tabindex="-1"
          class="nexa-number-input__step nexa-number-input__step--increase"
          [nexaStepButton]="increase"
          [attr.aria-label]="texts().increase"
          [disabled]="!canIncrease()"
        >
          <svg nexaPathIcon [d]="plusPath" />
        </button>
      }
    </div>
    ${FIELD_FOOTER}
    @if (name() && value() !== null) {
      <input type="hidden" [name]="name()" [value]="value()" [disabled]="native().disabled" />
    }
  `,
})
export class NexaNumberInput extends NexaBoxField {
  readonly min = input(undefined, { transform: optionalNumber });
  readonly max = input(undefined, { transform: optionalNumber });
  /** How much an arrow key or button adds. */
  readonly step = input(undefined, { transform: optionalNumber });
  /** How much PageUp, PageDown and Shift with an arrow add. Default: ten steps. */
  readonly largeStep = input(undefined, { transform: optionalNumber });
  /** Round to this many decimals. Default: as many as are typed. */
  readonly precision = input(undefined, { transform: optionalNumber });
  /** Language for the decimal sign and the thousands, such as "nl-NL". */
  readonly locale = input<string>();
  /** How the number looks: `{ style: "currency", currency: "EUR" }`. */
  readonly format = input<Intl.NumberFormatOptions>();
  /** Where the step buttons are: on top of each other, on both sides, or nowhere. */
  readonly buttons = input<NumberInputButtons>("stacked");
  /** Let the mouse wheel step while the field has focus. */
  readonly stepOnWheel = input(false, { transform: booleanAttribute });
  /** Names of the buttons, e.g. to translate them. */
  readonly labels = input<Partial<NumberInputLabels>>();

  /** The number, or null when empty. Supports `[(value)]`. */
  readonly value = model<number | null>(null);

  protected readonly upPath = NUMBER_INPUT_UP_ICON_PATH;
  protected readonly downPath = NUMBER_INPUT_DOWN_ICON_PATH;
  protected readonly plusPath = NUMBER_INPUT_PLUS_ICON_PATH;
  protected readonly minusPath = NUMBER_INPUT_MINUS_ICON_PATH;
  /** What is being typed; null when not typing. */
  protected readonly typed = signal<string | null>(null);
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>("input");

  private readonly rules = computed<NumberInputRules>(() => ({
    min: this.min(),
    max: this.max(),
    step: this.step(),
    largeStep: this.largeStep(),
    precision: this.precision(),
    locale: this.locale(),
    format: this.format(),
  }));
  protected readonly texts = computed(() => resolveOptions(NUMBER_INPUT_LABELS, this.labels()));
  protected readonly className = computed(() =>
    getNumberInputClassName({ ...this.field(), buttons: this.buttons() }),
  );
  protected readonly spin = computed(() => getNumberInputAttributes(this.value(), this.rules()));
  protected readonly text = computed(() => this.typed() ?? formatNumber(this.value(), this.rules()));
  protected readonly canIncrease = computed(
    () => !this.locked() && canStepNumber(this.value(), 1, this.rules()),
  );
  protected readonly canDecrease = computed(
    () => !this.locked() && canStepNumber(this.value(), -1, this.rules()),
  );
  protected readonly increase = () => this.stepBy(1);
  protected readonly decrease = () => this.stepBy(-1);

  constructor() {
    super();
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const input = this.input().nativeElement;
      const detach = attachNumberWheel(input, {
        isEnabled: () => this.stepOnWheel() && !this.locked() && input.ownerDocument.activeElement === input,
        step: (direction) => this.stepBy(direction),
      });
      destroyRef.onDestroy(detach);
    });
  }

  focus(): void {
    this.input().nativeElement.focus();
  }

  writeValue(value: unknown): void {
    this.typed.set(null);
    this.value.set(value == null || value === "" ? null : Number(value));
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (event.defaultPrevented || this.locked()) return;
    const rules = this.rules();
    const action = getNumberInputKeyAction(event, rules);
    if (action?.type === "commit") {
      // First make it the value; the next Enter sends the form.
      if (this.typed() === null) return;
      this.change(this.getCurrent());
    } else if (action?.type === "step") this.stepBy(action.direction, action.large);
    else if (action?.type === "limit")
      this.change(clampNumber(action.limit === "min" ? rules.min! : rules.max!, rules));
    else return;
    event.preventDefault();
  }

  protected onBlur(): void {
    // Not a number: back to what it was.
    if (this.typed() !== null) this.change(this.getCurrent());
    this.onTouched();
  }

  /** The value, with what is being typed. */
  private getCurrent(): number | null {
    const typed = this.typed();
    const result = typed === null ? null : commitNumberText(typed, this.rules());
    return result && !result.ignore ? result.value : this.value();
  }

  private change(next: number | null): void {
    this.typed.set(null);
    if (next === this.value()) return;
    this.value.set(next);
    this.onChange(next);
  }

  private stepBy(direction: 1 | -1, large = false): boolean {
    if (this.locked()) return false;
    const next = stepNumber(this.getCurrent(), direction, this.rules(), large);
    this.change(next);
    return canStepNumber(next, direction, this.rules());
  }
}
