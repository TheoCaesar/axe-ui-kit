import {
  Component,
  type ElementRef,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  input,
  linkedSignal,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from "@angular/core";
import {
  COLOR_EYEDROPPER_ICON_PATH,
  COLOR_PICKER_LABELS,
  COLOR_PICKER_START,
  LISTBOX_CLEAR_ICON_PATH,
  attachColorArea,
  commitColorText,
  getColorAreaAttributes,
  getColorAreaKeyColor,
  getColorPanelClassName,
  getColorPanelStyle,
  getColorPickerClassName,
  getColorSwatches,
  getColorValue,
  hasEyeDropper,
  isSameColor,
  opensDatePicker,
  parseColor,
  pickScreenColor,
  resolveOptions,
  syncColor,
  type ColorFormat,
  type ColorPanelOptions,
  type ColorPickerLabels,
  type ColorSwatch,
  type FloatingPlacement,
  type HSVA,
} from "@nexa-ui/core";
import { NEXA_POPOVER } from "../popover/popover";
import { FIELD_FOOTER, FIELD_LABEL, NexaBoxField } from "../utils/field";
import { optionalNumber } from "../utils/floating";
import { NexaPathIcon } from "../utils/icon";

/**
 * The panel of a color picker, for use directly on the page:
 *
 *   <nexa-color-panel alpha [swatches]="['#4f46e5', '#16a34a']" [(value)]="color" />
 */
@Component({
  selector: "nexa-color-panel",
  imports: [NexaPathIcon],
  host: { "[class]": "className()", "[style]": "style()" },
  template: `
    @if (!swatchesOnly()) {
      <div class="nexa-color-panel__area" #area>
        <div
          #thumb
          class="nexa-color-panel__thumb"
          data-autofocus
          [attr.role]="thumbAttrs().role"
          [attr.tabindex]="thumbAttrs().tabIndex ?? null"
          [attr.aria-label]="thumbAttrs()['aria-label']"
          [attr.aria-valuemin]="thumbAttrs()['aria-valuemin']"
          [attr.aria-valuemax]="thumbAttrs()['aria-valuemax']"
          [attr.aria-valuenow]="thumbAttrs()['aria-valuenow']"
          [attr.aria-valuetext]="thumbAttrs()['aria-valuetext']"
          [attr.aria-disabled]="thumbAttrs()['aria-disabled'] ?? null"
          (keydown)="onKeyDown($event)"
        ></div>
      </div>
      <div class="nexa-color-panel__row">
        @if (eyedropper()) {
          <button
            type="button"
            class="nexa-color-panel__eyedropper"
            [attr.aria-label]="texts().eyedropper"
            [disabled]="disabled()"
            (click)="pick()"
          >
            <svg nexaPathIcon [d]="eyedropperPath" />
          </button>
        }
        <div class="nexa-color-panel__bars">
          <input
            #hue
            type="range"
            class="nexa-color-panel__bar nexa-color-panel__bar--hue"
            min="0"
            max="359"
            [attr.aria-label]="texts().hue"
            [value]="round(color().h) % 360"
            [disabled]="disabled()"
            (input)="change({ h: hue.valueAsNumber })"
          />
          @if (alpha()) {
            <input
              #opacity
              type="range"
              class="nexa-color-panel__bar nexa-color-panel__bar--alpha"
              min="0"
              max="100"
              [attr.aria-label]="texts().alpha"
              [attr.aria-valuetext]="round(color().a * 100) + '%'"
              [value]="round(color().a * 100)"
              [disabled]="disabled()"
              (input)="change({ a: opacity.valueAsNumber / 100 })"
            />
          }
        </div>
      </div>
    }
    @if (items().length > 0) {
      <div class="nexa-color-panel__swatches" role="group" [attr.aria-label]="texts().swatches">
        @for (item of items(); track item.color) {
          <button
            type="button"
            class="nexa-color-panel__swatch"
            [style.--nexa-color-sample]="item.color"
            [attr.aria-label]="item.label"
            [title]="item.label"
            [attr.aria-pressed]="item.active"
            [disabled]="disabled()"
            (click)="chooseSwatch(item.color)"
          ></button>
        }
      </div>
    }
  `,
})
export class NexaColorPanel {
  /** How the value is written: "hex", "rgb" or "hsl". */
  readonly format = input<ColorFormat>();
  /** Lets people choose how see-through it is. */
  readonly alpha = input(false, { transform: booleanAttribute });
  /** Ready-made colours: a list of texts, or with names. */
  readonly swatches = input<readonly (string | ColorSwatch)[]>([]);
  /** Only the ready-made colours can be chosen. */
  readonly swatchesOnly = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Replace texts, e.g. to translate them. */
  readonly labels = input<Partial<ColorPickerLabels>>();

  /** The colour, such as "#4f46e5", or null. Supports `[(value)]`. */
  readonly value = model<string | null>(null);
  /** One of the ready-made colours was chosen. */
  readonly swatchChosen = output<string>();

  protected readonly eyedropperPath = COLOR_EYEDROPPER_ICON_PATH;
  protected readonly round = Math.round;
  protected readonly eyedropper = signal(false);
  private readonly area = viewChild<ElementRef<HTMLElement>>("area");
  private readonly thumb = viewChild<ElementRef<HTMLElement>>("thumb");

  private readonly options = computed<ColorPanelOptions>(() => ({
    format: this.format(),
    alpha: this.alpha(),
    disabled: this.disabled(),
  }));
  /** What the panel shows. Follows a new value from outside. */
  protected readonly color = linkedSignal<string | null, HSVA>({
    source: this.value,
    computation: (value, previous) =>
      untracked(() => syncColor(previous?.value ?? COLOR_PICKER_START, value, this.options())),
  });
  protected readonly texts = computed(() => resolveOptions(COLOR_PICKER_LABELS, this.labels()));
  protected readonly className = computed(() => getColorPanelClassName(this.options()));
  protected readonly style = computed(() => getColorPanelStyle(this.color()));
  protected readonly thumbAttrs = computed(() =>
    getColorAreaAttributes(this.color(), this.texts(), this.disabled()),
  );
  protected readonly items = computed(() =>
    getColorSwatches(this.swatches()).map((swatch) => ({
      ...swatch,
      active: isSameColor(swatch.color, this.value()),
    })),
  );

  constructor() {
    // Only known in the browser, so not on a page that a server made.
    afterNextRender(() => this.eyedropper.set(hasEyeDropper()));
    afterRenderEffect((onCleanup) => {
      const area = this.area()?.nativeElement;
      if (!area) return;
      const detach = attachColorArea(area, {
        isDisabled: () => this.disabled(),
        onStart: () => this.thumb()?.nativeElement.focus({ preventScroll: true }),
        onChange: (s, v) => this.change({ s, v }),
      });
      onCleanup(detach);
    });
  }

  protected change(part: Partial<HSVA>): void {
    const color = { ...this.color(), ...part };
    this.value.set(getColorValue(color, this.options()));
    this.color.set(color);
  }

  protected chooseSwatch(text: string): void {
    const color = parseColor(text);
    if (!color) return;
    this.change(color);
    this.swatchChosen.emit(getColorValue(color, this.options()));
  }

  protected onKeyDown(event: KeyboardEvent): void {
    const next = this.disabled() ? null : getColorAreaKeyColor(event, this.color());
    if (!next) return;
    event.preventDefault();
    this.change(next);
  }

  protected async pick(): Promise<void> {
    const picked = await pickScreenColor();
    if (picked) this.change({ ...picked, a: this.color().a });
  }
}

/**
 * A text field for a colour, with a panel to pick it.
 *
 *   <nexa-color-picker label="Brand colour" [(value)]="color" />
 *   <nexa-color-picker label="Label" [swatches]="colors" swatchesOnly />
 */
@Component({
  selector: "nexa-color-picker",
  imports: [NexaColorPanel, NexaPathIcon, ...NEXA_POPOVER],
  host: { "[class]": "className()" },
  template: `
    ${FIELD_LABEL}
    <div class="nexa-input__control" #control (focusout)="onLeave($event, control)">
      <button
        type="button"
        class="nexa-color-picker__trigger"
        [attr.aria-label]="texts().open"
        [disabled]="locked()"
        [nexaPopoverTrigger]="popover"
        (click)="opener.set(null)"
      >
        <span
          class="nexa-color-picker__sample"
          [attr.data-empty]="value() ? null : ''"
          [style.--nexa-color-sample]="value()"
        ></span>
      </button>
      <input
        #input
        type="text"
        autocomplete="off"
        spellcheck="false"
        class="nexa-input__native"
        [id]="ids().input"
        [value]="typed() ?? value() ?? ''"
        [disabled]="native().disabled"
        [readOnly]="readOnly() || !canType()"
        [required]="native().required"
        [attr.placeholder]="placeholder() ?? null"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-invalid]="native()['aria-invalid'] ?? null"
        [attr.aria-describedby]="describedBy()"
        (input)="typed.set(input.value)"
        (keydown)="onKeyDown($event)"
        (click)="!canType() && openFrom(input)"
        (blur)="onBlur()"
      />
      @if (clearable() && !locked() && value()) {
        <button
          type="button"
          class="nexa-date-picker__clear"
          [attr.aria-label]="texts().clear"
          (click)="clear()"
        >
          <svg nexaPathIcon [d]="clearPath" />
        </button>
      }
    </div>
    <nexa-popover
      #popover
      size="auto"
      modal
      [(open)]="open"
      [ariaLabel]="texts().open"
      [anchor]="control"
      [insideElements]="[control]"
      [finalFocus]="opener()"
      [placement]="placement()"
      [offset]="offset()"
      [crossOffset]="crossOffset()"
      [flip]="flip()"
      [shift]="shift()"
      [collisionPadding]="collisionPadding()"
      [strategy]="strategy()"
    >
      @if (open()) {
        <nexa-color-panel
          [format]="format()"
          [alpha]="alpha()"
          [swatches]="swatches()"
          [swatchesOnly]="swatchesOnly()"
          [labels]="labels()"
          [value]="value()"
          (valueChange)="change($event)"
          (swatchChosen)="swatchesOnly() && open.set(false)"
        />
      }
    </nexa-popover>
    ${FIELD_FOOTER}
    @if (name() && value()) {
      <input type="hidden" [name]="name()" [value]="value()" [disabled]="native().disabled" />
    }
  `,
})
export class NexaColorPicker extends NexaBoxField {
  readonly clearable = input(false, { transform: booleanAttribute });
  /** How the value is written: "hex", "rgb" or "hsl". */
  readonly format = input<ColorFormat>();
  /** Lets people choose how see-through it is. */
  readonly alpha = input(false, { transform: booleanAttribute });
  /** Ready-made colours: a list of texts, or with names. */
  readonly swatches = input<readonly (string | ColorSwatch)[]>([]);
  /** Only the ready-made colours can be chosen. */
  readonly swatchesOnly = input(false, { transform: booleanAttribute });
  /** Off: a colour can only be picked, not typed. Default: on, except with `swatchesOnly`. */
  readonly typeable = input<boolean>();
  /** Replace texts, e.g. to translate them. */
  readonly labels = input<Partial<ColorPickerLabels>>();

  // Where the panel opens; the same as for <nexa-popover>.
  readonly placement = input<FloatingPlacement>("bottom-start");
  readonly offset = input<number | undefined, number | string | undefined>(4, { transform: optionalNumber });
  readonly crossOffset = input(undefined, { transform: optionalNumber });
  readonly flip = input(true, { transform: booleanAttribute });
  readonly shift = input(true, { transform: booleanAttribute });
  readonly collisionPadding = input(undefined, { transform: optionalNumber });
  readonly strategy = input<"absolute" | "fixed">();

  /** The colour, such as "#4f46e5", or null when empty. Supports `[(value)]`. */
  readonly value = model<string | null>(null);
  /** Supports `[(open)]`. */
  readonly open = model(false);

  protected readonly clearPath = LISTBOX_CLEAR_ICON_PATH;
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>("input");
  /** What is being typed; null when not typing. */
  protected readonly typed = signal<string | null>(null);
  /** Where focus goes back to; the sample when null. */
  protected readonly opener = signal<HTMLElement | null>(null);

  protected readonly texts = computed(() => resolveOptions(COLOR_PICKER_LABELS, this.labels()));
  protected readonly className = computed(() => getColorPickerClassName(this.field()));
  protected readonly canType = computed(() => this.typeable() ?? !this.swatchesOnly());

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

  protected change(value: string | null): void {
    this.typed.set(null);
    if (value === this.value()) return;
    this.value.set(value);
    this.onChange(value);
  }

  protected openFrom(opener: HTMLElement): void {
    if (this.locked() || this.open()) return;
    this.opener.set(opener);
    this.open.set(true);
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (event.defaultPrevented || this.locked()) return;
    if (opensDatePicker(event, this.canType())) {
      event.preventDefault();
      this.commit();
      this.openFrom(event.target as HTMLElement);
    } else if (event.key === "Enter" && this.typed() !== null) {
      // First make it the value; the next Enter sends the form.
      event.preventDefault();
      this.commit();
    }
  }

  protected onBlur(): void {
    const input = this.input().nativeElement;
    // Switching to another window also blurs, but the element stays active.
    if (input.ownerDocument.activeElement !== input) this.commit();
  }

  protected onLeave(event: FocusEvent, control: HTMLElement): void {
    if (!control.contains(event.relatedTarget as Node | null) && !this.open()) this.onTouched();
  }

  private commit(): void {
    const typed = this.typed();
    if (typed === null) return;
    const result = commitColorText(typed, { format: this.format(), alpha: this.alpha() });
    // Not a colour: back to what it was.
    if (result.ignore) this.typed.set(null);
    else this.change(result.value);
  }
}
