import {
  Component,
  DOCUMENT,
  type ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
  viewChildren,
} from "@angular/core";
import {
  attachSliderDrag,
  createId,
  getSliderClassName,
  getSliderIds,
  getSliderKeyValue,
  getSliderMarks,
  getSliderPosition,
  getSliderRangeAttributes,
  getSliderThumbAttributes,
  getSliderThumbLabel,
  isSliderLocked,
  moveSliderThumb,
  resolveSliderOptions,
  showsSliderError,
  toSliderValues,
  type SliderBubble,
  type SliderColor,
  type SliderMark,
  type SliderOptions,
  type SliderSize,
  type SliderTrack,
} from "@nexa-ui/core";
import { NexaFormControl } from "../utils/form-control";
import { optionalNumber } from "../utils/floating";

/**
 * Pick a number by dragging, or a range with two or more thumbs.
 *
 *   <nexa-slider label="Volume" [(value)]="volume" />            volume = 40
 *   <nexa-slider label="Price" [(value)]="price" showValue />    price = [20, 80]
 *   <nexa-slider label="Price" [formControl]="priceControl" />
 *
 * `nexaPrefix` and `nexaSuffix` on an element put it before or after the slider.
 */
@Component({
  selector: "nexa-slider",
  host: {
    "[class]": "className()",
    "[attr.role]": "values().length > 1 ? 'group' : null",
    "[attr.aria-label]": "values().length > 1 && !label() ? (ariaLabel() ?? null) : null",
    "[attr.aria-labelledby]": "values().length > 1 && label() ? ids.label : null",
  },
  template: `
    @if (label() || showValue()) {
      <div class="nexa-slider__header">
        @if (label()) {
          <span class="nexa-slider__label" [id]="ids.label">{{ label() }}</span>
        }
        @if (showValue()) {
          <span class="nexa-slider__value" aria-hidden="true">{{ valueText() }}</span>
        }
      </div>
    }
    <div class="nexa-slider__row">
      <span class="nexa-slider__prefix"><ng-content select="[nexaPrefix]" /></span>
      <div class="nexa-slider__control" #control>
        <div class="nexa-slider__rail" #rail>
          <div class="nexa-slider__track" [attr.data-inverted]="inverted()"></div>
          <div
            class="nexa-slider__range"
            [attr.data-inverted]="inverted()"
            [attr.data-edge-start]="range()['data-edge-start'] ?? null"
            [attr.data-edge-end]="range()['data-edge-end'] ?? null"
            [style]="range().style"
          ></div>
          @for (mark of marksShown(); track mark.value) {
            <span
              class="nexa-slider__mark"
              aria-hidden="true"
              [attr.data-active]="mark.active ? '' : null"
              [style.--nexa-slider-position]="mark.position + '%'"
            >
              @if (mark.label) {
                <span class="nexa-slider__mark-label">{{ mark.label }}</span>
              }
            </span>
          }
          @for (thumb of thumbs(); track $index) {
            <div
              #thumbElement
              class="nexa-slider__thumb"
              [id]="thumb.attrs.id"
              [attr.role]="thumb.attrs.role"
              [attr.tabindex]="thumb.attrs.tabIndex ?? null"
              [attr.aria-valuemin]="thumb.attrs['aria-valuemin']"
              [attr.aria-valuemax]="thumb.attrs['aria-valuemax']"
              [attr.aria-valuenow]="thumb.attrs['aria-valuenow']"
              [attr.aria-valuetext]="thumb.attrs['aria-valuetext'] ?? null"
              [attr.aria-orientation]="thumb.attrs['aria-orientation']"
              [attr.aria-label]="thumb.attrs['aria-label'] ?? null"
              [attr.aria-labelledby]="thumb.attrs['aria-labelledby'] ?? null"
              [attr.aria-describedby]="thumb.attrs['aria-describedby'] ?? null"
              [attr.aria-disabled]="thumb.attrs['aria-disabled'] ?? null"
              [attr.aria-readonly]="thumb.attrs['aria-readonly'] ?? null"
              [attr.aria-invalid]="thumb.attrs['aria-invalid'] ?? null"
              [attr.data-dragging]="dragging() === $index ? '' : null"
              [style.--nexa-slider-position]="thumb.position + '%'"
              (keydown)="onKeyDown($event, $index)"
              (blur)="onTouched()"
            >
              @if (bubble() !== "off") {
                <span class="nexa-slider__bubble" aria-hidden="true">{{ thumb.text }}</span>
              }
            </div>
          }
        </div>
      </div>
      <span class="nexa-slider__suffix"><ng-content select="[nexaSuffix]" /></span>
    </div>
    @if (showError()) {
      <div class="nexa-slider__footer">
        <p class="nexa-slider__error" [id]="ids.error">{{ errorText() }}</p>
      </div>
    } @else if (helperText()) {
      <div class="nexa-slider__footer">
        <p class="nexa-slider__helper" [id]="ids.helper">{{ helperText() }}</p>
      </div>
    }
    @if (name()) {
      @for (value of values(); track $index) {
        <input type="hidden" [name]="name()" [value]="value" [disabled]="options().disabled" />
      }
    }
  `,
})
export class NexaSlider extends NexaFormControl {
  readonly min = input(undefined, { transform: optionalNumber });
  readonly max = input(undefined, { transform: optionalNumber });
  /** Distance between values. `null`: only the values of `marks` can be chosen. */
  readonly step = input<number | null | undefined, number | string | null | undefined>(undefined, {
    transform: (value) => (value === null ? null : optionalNumber(value)),
  });
  /** Step for PageUp/PageDown and Shift + arrow. Default: a tenth of the slider. */
  readonly largeStep = input(undefined, { transform: optionalNumber });
  /** Smallest distance between two thumbs. */
  readonly minDistance = input(undefined, { transform: optionalNumber });
  /** `marks` alone puts a dot at every step; a list puts them where you want, with labels. */
  readonly marks = input<boolean | readonly SliderMark[], boolean | "" | readonly SliderMark[]>(false, {
    transform: (value) => (value === "" ? true : value),
  });
  readonly size = input<SliderSize>();
  readonly color = input<SliderColor>();
  readonly vertical = input(false, { transform: booleanAttribute });
  /** Low values at the end instead of the start. */
  readonly reversed = input(false, { transform: booleanAttribute });
  readonly track = input<SliderTrack>();
  /** With one thumb: fill from this value instead of `min`. */
  readonly origin = input(undefined, { transform: optionalNumber });
  /** The value above the thumb: while used, always, or never. */
  readonly bubble = input<SliderBubble>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readOnly = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });

  readonly label = input<string>();
  /** Accessible name when there is no visible label. */
  readonly ariaLabel = input<string>();
  readonly helperText = input<string>();
  /** Shown instead of the helper text while the field is invalid. */
  readonly errorText = input<string>();
  /** Shows the value at the end of the label. */
  readonly showValue = input(false, { transform: booleanAttribute });
  /** Turns a value into text, on screen and for screen readers. */
  readonly formatValue = input<(value: number) => string>(String);
  /** Names of the thumbs. Default for two: "Minimum" and "Maximum". */
  readonly thumbLabels = input<readonly string[]>();
  /** Name for plain HTML forms. One hidden input is rendered per thumb. */
  readonly name = input<string>();

  /** A number, or a list with one number per thumb. Supports `[(value)]`. */
  // `any`: a number or a list, which a template can't express in one type for `[(value)]`.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly value = model<any>(null);
  /** The user let go or pressed a key. For slow work, such as loading results. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly valueCommit = output<any>();

  protected readonly ids = getSliderIds(createId("nexa-slider"));
  private readonly baseId = this.ids.label.replace(/-label$/, "");
  protected readonly dragging = signal<number | null>(null);
  private readonly view = inject(DOCUMENT).defaultView;
  private readonly control = viewChild.required<ElementRef<HTMLElement>>("control");
  private readonly rail = viewChild.required<ElementRef<HTMLElement>>("rail");
  private readonly thumbElements = viewChildren<ElementRef<HTMLElement>>("thumbElement");

  protected readonly options = computed<SliderOptions>(() => ({
    min: this.min(),
    max: this.max(),
    step: this.step(),
    largeStep: this.largeStep(),
    minDistance: this.minDistance(),
    marks: this.marks(),
    size: this.size(),
    color: this.color(),
    vertical: this.vertical(),
    reversed: this.reversed(),
    track: this.track(),
    origin: this.origin(),
    bubble: this.bubble(),
    disabled: this.disabled() || this.formDisabled(),
    readOnly: this.readOnly(),
    invalid: this.invalid() || this.controlInvalid(),
  }));
  private readonly parts = computed(() => ({
    label: !!this.label(),
    helperText: !!this.helperText(),
    errorText: !!this.errorText(),
  }));
  protected readonly className = computed(() => getSliderClassName(this.options()));
  protected readonly showError = computed(() => showsSliderError(this.options(), this.parts()));
  protected readonly inverted = computed(() =>
    resolveSliderOptions(this.options()).track === "inverted" ? "" : null,
  );
  protected readonly values = computed<readonly number[]>(() => toSliderValues(this.value(), this.options()));
  protected readonly valueText = computed(() => this.values().map(this.formatValue()).join(" – "));
  protected readonly range = computed(() => getSliderRangeAttributes(this.values(), this.options()));
  protected readonly marksShown = computed(() => getSliderMarks(this.values(), this.options()));
  protected readonly thumbs = computed(() => {
    const values = this.values();
    const options = this.options();
    return values.map((value, index) => {
      const text = this.formatValue()(value);
      const thumbLabel = getSliderThumbLabel(index, values.length, this.thumbLabels());
      return {
        text,
        position: getSliderPosition(value, options),
        attrs: getSliderThumbAttributes(options, this.baseId, values, index, {
          ...this.parts(),
          thumbLabel: thumbLabel ?? (this.label() ? undefined : this.ariaLabel()),
          valueText: text,
        }),
      };
    });
  });

  constructor() {
    super();
    afterRenderEffect((onCleanup) => {
      onCleanup(
        attachSliderDrag(this.control().nativeElement, {
          getState: () => ({
            values: this.values(),
            options: this.options(),
            rtl: this.isRtl(),
            rail: this.rail().nativeElement.getBoundingClientRect(),
          }),
          getThumbIndex: (target) =>
            this.thumbElements().findIndex((thumb) => thumb.nativeElement.contains(target as Node)),
          onActive: (index) => {
            if (index !== null) this.thumbElements()[index]?.nativeElement.focus({ preventScroll: true });
            this.dragging.set(index);
          },
          onChange: (values) => this.setValues(values),
          onCommit: (values) => this.valueCommit.emit(this.toValue(values)),
        }),
      );
    });
  }

  writeValue(value: unknown): void {
    this.value.set(value);
  }

  protected onKeyDown(event: KeyboardEvent, index: number): void {
    const options = this.options();
    if (event.defaultPrevented || isSliderLocked(options)) return;
    const values = this.values();
    const wanted = getSliderKeyValue(event, values[index]!, options, this.isRtl());
    if (wanted === null) return;
    event.preventDefault();
    const next = moveSliderThumb(values, index, wanted, options);
    if (next === values) return;
    this.setValues(next);
    this.valueCommit.emit(this.toValue(next));
  }

  private isRtl(): boolean {
    return this.view?.getComputedStyle(this.control().nativeElement).direction === "rtl";
  }

  /** Back to the shape of `value`: a number or a list. */
  private toValue(values: readonly number[]): number | number[] {
    return Array.isArray(this.value()) ? [...values] : values[0]!;
  }

  private setValues(values: readonly number[]): void {
    const value = this.toValue(values);
    this.value.set(value);
    this.onChange(value);
  }
}
