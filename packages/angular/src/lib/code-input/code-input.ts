import {
  Component,
  type ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  input,
  model,
  output,
  signal,
  viewChild,
} from "@angular/core";
import {
  cleanCode,
  getCodeInputAttributes,
  getCodeInputClassName,
  getCodeKeyPosition,
  getCodeSelection,
  getCodeSlotAt,
  getCodeSlots,
  getNextCode,
  getNextCodePosition,
  isCodeComplete,
  resolveCodeInputOptions,
  type CodeInputOptions,
  type CodeInputType,
  type CodeInputVariant,
  type InputOptions,
} from "@nexa-ui/core";
import { FIELD_FOOTER, FIELD_LABEL, NexaField } from "../utils/field";
import { optionalNumber } from "../utils/floating";

/**
 * A box per character, for a code from an SMS or an app.
 *
 *   <nexa-code-input label="Code" length="6" [(value)]="code" (completed)="verify($event)" />
 */
@Component({
  selector: "nexa-code-input",
  host: { "[class]": "className()" },
  template: `
    ${FIELD_LABEL}
    <div class="nexa-code-input__control">
      <input
        #input
        class="nexa-code-input__native"
        spellcheck="false"
        autocorrect="off"
        [id]="ids().input"
        [attr.type]="attrs().type"
        [attr.inputmode]="attrs().inputMode"
        [attr.autocomplete]="attrs().autoComplete"
        [attr.autocapitalize]="attrs().autoCapitalize"
        [attr.minlength]="resolved().length"
        [attr.name]="name() ?? null"
        [value]="code()"
        [disabled]="native().disabled"
        [readOnly]="native().readOnly"
        [required]="native().required"
        [attr.aria-invalid]="native()['aria-invalid'] ?? null"
        [attr.aria-describedby]="describedBy()"
        [attr.aria-label]="ariaLabel() ?? null"
        (input)="onInput($event)"
        (keydown)="onKeyDown($event)"
        (click)="onClick($event)"
        (focus)="cursor.set({ at: code().length })"
        (blur)="cursor.set(null); onTouched()"
      />
      @for (slot of slots(); track slot.index) {
        @if (slot.separated) {
          <span class="nexa-code-input__separator" aria-hidden="true"></span>
        }
        <span
          class="nexa-code-input__slot"
          aria-hidden="true"
          [attr.data-active]="slot.active ? '' : null"
          [attr.data-filled]="slot.text ? '' : null"
          [attr.data-first]="slot.first ? '' : null"
          [attr.data-last]="slot.last ? '' : null"
        >
          @if (slot.caret && !readOnly()) {
            <span class="nexa-code-input__caret"></span>
          } @else {
            {{ slot.text }}
          }
        </span>
      }
    </div>
    ${FIELD_FOOTER}
  `,
})
export class NexaCodeInput extends NexaField {
  readonly variant = input<CodeInputVariant>();
  readonly readOnly = input(false, { transform: booleanAttribute });
  /** How many characters the code has. */
  readonly length = input(undefined, { transform: optionalNumber });
  /** What can be typed: digits, digits and letters, or anything but spaces. */
  readonly type = input<CodeInputType>();
  /** Shows dots, like a password. */
  readonly mask = input(false, { transform: booleanAttribute });
  /** Turns letters into capitals. */
  readonly uppercase = input(false, { transform: booleanAttribute });
  /** Boxes per group, with a line between them. */
  readonly groupSize = input(undefined, { transform: optionalNumber });
  /** Boxes against each other in place of loose ones. */
  readonly attached = input(false, { transform: booleanAttribute });

  /** The code. Supports `[(value)]`. */
  readonly value = model("");
  /** All boxes are filled. A good moment to check the code. */
  readonly completed = output<string>();

  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>("input");
  /** Where the cursor is; null without focus. A new object each time, so the effect always runs. */
  protected readonly cursor = signal<{ at: number } | null>(null);

  protected readonly options = computed<CodeInputOptions>(() => ({
    ...this.field(),
    length: this.length(),
    type: this.type(),
    mask: this.mask(),
    uppercase: this.uppercase(),
    groupSize: this.groupSize(),
    attached: this.attached(),
  }));
  protected readonly resolved = computed(() => resolveCodeInputOptions(this.options()));
  protected readonly className = computed(() => getCodeInputClassName(this.options()));
  protected readonly attrs = computed(() => getCodeInputAttributes(this.options()));
  protected readonly code = computed(() => cleanCode(this.value(), this.options()));
  protected readonly slots = computed(() =>
    getCodeSlots(this.code(), this.cursor()?.at ?? null, this.options()),
  );

  constructor() {
    super();
    // Select the character in the active box, so typing replaces it.
    afterRenderEffect(() => {
      const cursor = this.cursor();
      const input = this.input().nativeElement;
      const [start, end] = getCodeSelection(this.code(), cursor?.at ?? 0, this.options());
      if (cursor && input.ownerDocument.activeElement === input) input.setSelectionRange(start, end);
    });
  }

  focus(): void {
    this.input().nativeElement.focus();
  }

  writeValue(value: unknown): void {
    this.value.set(value == null ? "" : String(value));
  }

  protected override getFieldOptions(): Partial<InputOptions> {
    return { variant: this.variant(), readOnly: this.readOnly() };
  }

  protected onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const { data, inputType } = event as InputEvent;
    const text = input.value;
    const code = this.code();
    const next = getNextCode(code, text, data, this.options());
    const at =
      next === code && text !== code && data
        ? (this.cursor()?.at ?? 0)
        : getNextCodePosition(text, input.selectionStart ?? text.length, inputType, this.options());
    // The binding only writes when the code changes, so take refused characters out here.
    if (input.value !== next) input.value = next;
    this.cursor.set({ at });
    if (next === code) return;
    this.value.set(next);
    this.onChange(next);
    if (isCodeComplete(next, this.options())) this.completed.emit(next);
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (event.defaultPrevented) return;
    const code = this.code();
    const at = getCodeKeyPosition(event, Math.min(this.cursor()?.at ?? 0, code.length), code);
    if (at === null) return;
    event.preventDefault();
    this.cursor.set({ at });
  }

  protected onClick(event: MouseEvent): void {
    // A click from a screen reader has no place: stay where we are.
    if (event.detail === 0) return;
    const input = event.target as HTMLElement;
    const boxes = input.parentElement!.querySelectorAll(".nexa-code-input__slot");
    this.cursor.set({ at: Math.min(getCodeSlotAt(event.clientX, boxes), this.code().length) });
  }
}
