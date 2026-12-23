import {
  Component,
  type DoCheck,
  type ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  signal,
  viewChild,
} from "@angular/core";
import { type ControlValueAccessor, NgControl, Validators } from "@angular/forms";
import {
  autoResizeTextarea,
  createId,
  getTextareaClassName,
  getTextareaCountText,
  getTextareaIds,
  getTextareaNativeAttributes,
  showsTextareaError,
  type TextareaOptions,
  type TextareaResize,
  type TextareaSize,
  type TextareaVariant,
} from "@nexa-ui/core";

const optionalNumber = (v: unknown) => (v == null || v === "" ? undefined : numberAttribute(v));

/**
 * Multi-line text field.
 *
 *   <nexa-textarea label="Comment" [(value)]="comment" />
 *   <nexa-textarea label="Comment" [formControl]="commentCtrl" autoResize [maxRows]="8" />
 *   <nexa-textarea label="Bio" name="bio" [(ngModel)]="bio" [maxLength]="500" showCount />
 */
@Component({
  selector: "nexa-textarea",
  host: { "[class]": "className()" },
  template: `
    @if (label()) {
      <label class="nexa-textarea__label" [id]="ids.label" [for]="resolvedId()">
        {{ label() }}
        @if (isRequired()) {
          <span class="nexa-textarea__required" aria-hidden="true">*</span>
        }
      </label>
    }
    <div class="nexa-textarea__control">
      <textarea
        #native
        class="nexa-textarea__native"
        [id]="resolvedId()"
        [value]="value()"
        [rows]="rows()"
        [disabled]="nativeAttrs().disabled"
        [readOnly]="nativeAttrs().readOnly"
        [required]="nativeAttrs().required"
        [attr.aria-invalid]="nativeAttrs()['aria-invalid'] ?? null"
        [attr.aria-describedby]="nativeAttrs()['aria-describedby'] ?? null"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.placeholder]="placeholder() ?? null"
        [attr.name]="name() ?? null"
        [attr.maxlength]="maxLength() ?? null"
        (input)="onInput($event)"
        (blur)="onTouched()"
      ></textarea>
    </div>
    @if (helperText() || showError() || countText() !== null) {
      <div class="nexa-textarea__footer">
        @if (showError()) {
          <p class="nexa-textarea__error" [id]="ids.error">{{ errorText() }}</p>
        } @else if (helperText()) {
          <p class="nexa-textarea__helper" [id]="ids.helper">{{ helperText() }}</p>
        }
        @if (countText() !== null) {
          <span class="nexa-textarea__count" [id]="ids.count">{{ countText() }}</span>
        }
      </div>
    }
  `,
})
export class NexaTextarea implements ControlValueAccessor, DoCheck {
  readonly variant = input<TextareaVariant>();
  readonly size = input<TextareaSize>();
  readonly resize = input<TextareaResize>();
  /** Grows with the content between `rows` and `maxRows`. */
  readonly autoResize = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readOnly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly showCount = input(false, { transform: booleanAttribute });
  readonly fullWidth = input(false, { transform: booleanAttribute });

  readonly label = input<string>();
  readonly helperText = input<string>();
  /** Shown instead of the helper text while invalid. */
  readonly errorText = input<string>();

  /** Visible rows; also the minimum height with autoResize. */
  readonly rows = input(3, { transform: numberAttribute });
  /** With autoResize: the height stops growing here and a scrollbar appears. */
  readonly maxRows = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
  readonly placeholder = input<string>();
  readonly name = input<string>();
  readonly maxLength = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
  /** Accessible name when there is no visible label. */
  readonly ariaLabel = input<string>();
  /** Id for the native <textarea>; generated when not given. */
  readonly textareaId = input<string>();

  /** The text. Supports `[(value)]`. */
  readonly value = model("");

  protected readonly ids = getTextareaIds(createId("nexa-textarea"));
  protected readonly resolvedId = computed(() => this.textareaId() ?? this.ids.textarea);

  private readonly formDisabled = signal(false);
  private readonly controlInvalid = signal(false);
  private readonly controlRequired = signal(false);
  private readonly ngControl = inject(NgControl, { self: true, optional: true });
  private readonly nativeTextarea = viewChild.required<ElementRef<HTMLTextAreaElement>>("native");

  protected readonly isRequired = computed(() => this.required() || this.controlRequired());

  protected readonly options = computed<TextareaOptions>(() => ({
    variant: this.variant(),
    size: this.size(),
    resize: this.resize(),
    autoResize: this.autoResize(),
    disabled: this.disabled() || this.formDisabled(),
    readOnly: this.readOnly(),
    required: this.isRequired(),
    invalid: this.invalid() || this.controlInvalid(),
    showCount: this.showCount(),
    fullWidth: this.fullWidth(),
  }));

  protected readonly countText = computed(() =>
    this.showCount() ? getTextareaCountText(this.value(), this.maxLength()) : null,
  );
  private readonly parts = computed(() => ({
    helperText: !!this.helperText(),
    errorText: !!this.errorText(),
    count: this.countText() !== null,
  }));

  protected readonly className = computed(() => getTextareaClassName(this.options()));
  protected readonly nativeAttrs = computed(() =>
    getTextareaNativeAttributes(this.options(), { ...this.ids, textarea: this.resolvedId() }, this.parts()),
  );
  protected readonly showError = computed(() => showsTextareaError(this.options(), this.parts()));

  private onChange: (value: string) => void = () => {};
  protected onTouched: () => void = () => {};

  constructor() {
    if (this.ngControl) this.ngControl.valueAccessor = this;

    // Runs after Angular has written the new value into the DOM, and again
    // whenever a signal read here changes (the value, rows, maxRows, autoResize).
    afterRenderEffect(() => {
      this.value(); // read only to re-run when the text changes
      if (!this.autoResize()) return;
      const el = this.nativeTextarea().nativeElement;
      autoResizeTextarea(el, getComputedStyle(el), this.rows(), this.maxRows());
    });
  }

  ngDoCheck(): void {
    const control = this.ngControl;
    if (!control) return;
    this.controlInvalid.set(!!control.invalid && (!!control.touched || !!control.dirty));
    this.controlRequired.set(!!control.control?.hasValidator(Validators.required));
  }

  /** Moves focus to the native textarea. */
  focus(): void {
    this.nativeTextarea().nativeElement.focus();
  }

  protected onInput(event: Event): void {
    const value = (event.target as HTMLTextAreaElement).value;
    this.value.set(value);
    this.onChange(value);
  }

  // ControlValueAccessor
  writeValue(value: unknown): void {
    this.value.set(value == null ? "" : String(value));
  }
  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }
}
