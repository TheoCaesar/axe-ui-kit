import {
  Component,
  afterRenderEffect,
  booleanAttribute,
  computed,
  input,
  model,
  output,
  signal,
} from "@angular/core";
import {
  BACKSPACE_ICON_PATH,
  PIN_PAD_LABELS,
  createId,
  cx,
  getNextPin,
  getPinKeys,
  type InputSize,
  type PinPadLabels,
} from "@nexa-ui/core";
import { NgTemplateOutlet } from "@angular/common";
import { optionalNumber } from "../utils/floating";
import { NexaPathIcon } from "../utils/icon";

/**
 * Big keys for a PIN. The keyboard works too.
 *
 *   <nexa-pin-pad length="4" [error]="error()" (completed)="check($event)" />
 *
 * `nexaPinPadExtra` puts something in the corner below, such as a button for a fingerprint.
 */
@Component({
  selector: "nexa-pin-pad",
  imports: [NexaPathIcon, NgTemplateOutlet],
  host: {
    role: "group",
    "[class]": "className()",
    "[attr.aria-labelledby]": "id + 'label'",
    "[attr.aria-describedby]": "error() ? id + 'error' : null",
    "(keydown)": "onKeyDown($event)",
  },
  template: `
    <ng-template #digit let-key>
      <button
        type="button"
        class="nexa-pin-pad__key"
        [attr.aria-label]="texts().key(key)"
        [disabled]="locked()"
        (click)="press(key)"
      >
        {{ key }}
      </button>
    </ng-template>
    <span [id]="id + 'label'" class="nexa-pin-pad__label">{{ label() ?? texts().title }}</span>
    <span class="nexa-pin-pad__dots" aria-hidden="true">
      @for (filled of dots(); track $index) {
        <span class="nexa-pin-pad__dot" [attr.data-filled]="filled || null"></span>
      }
    </span>
    <span class="nexa-visually-hidden" role="status">{{ texts().entered(value().length, length()) }}</span>
    <span [id]="id + 'error'" class="nexa-pin-pad__error" role="alert">{{ error() }}</span>
    <div class="nexa-pin-pad__keys" dir="ltr">
      @for (key of keys().slice(0, 9); track key) {
        <ng-container [ngTemplateOutlet]="digit" [ngTemplateOutletContext]="{ $implicit: key }" />
      }
      <span class="nexa-pin-pad__extra"><ng-content select="[nexaPinPadExtra]" /></span>
      <ng-container [ngTemplateOutlet]="digit" [ngTemplateOutletContext]="{ $implicit: keys()[9] }" />
      <button
        type="button"
        class="nexa-pin-pad__key nexa-pin-pad__key--plain"
        [attr.aria-label]="texts().remove"
        [disabled]="locked() || value() === ''"
        (click)="press('Backspace')"
      >
        <svg nexaPathIcon [d]="backspacePath" />
      </button>
    </div>
  `,
})
export class NexaPinPad {
  /** Supports `[(value)]`. */
  readonly value = model("");
  /** All digits are there. Check them, and set `error` or go on. */
  readonly completed = output<string>();
  readonly length = input(4, { transform: (value: number | string) => optionalNumber(value) || 4 });
  /** Puts the digits in another order each time, so nobody can follow your finger. */
  readonly shuffle = input(false, { transform: booleanAttribute });
  readonly size = input<InputSize>("md");
  /** What was wrong. It shakes, and the next key starts again. */
  readonly error = input<string | null>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  /** Text above the dots. Default: "Enter your PIN". */
  readonly label = input<string>();
  readonly labels = input<Partial<PinPadLabels>>();

  protected readonly id = createId("nexa-pin-pad");
  protected readonly backspacePath = BACKSPACE_ICON_PATH;
  protected readonly texts = computed(() => ({ ...PIN_PAD_LABELS, ...this.labels() }));
  protected readonly locked = computed(() => this.disabled() || this.loading());
  protected readonly keys = signal(getPinKeys());
  protected readonly dots = computed(() =>
    Array.from({ length: this.length() }, (_, i) => i < this.value().length),
  );
  protected readonly className = computed(() =>
    cx(
      "nexa-pin-pad",
      `nexa-pin-pad--${this.size()}`,
      this.error() && "nexa-pin-pad--error",
      this.locked() && "nexa-pin-pad--disabled",
    ),
  );

  constructor() {
    // The server and the browser would shuffle in another way, so it happens after the first time.
    afterRenderEffect(() => this.keys.set(getPinKeys(this.shuffle())));
  }

  protected press(key: string): boolean {
    if (this.locked()) return false;
    const length = this.length();
    // A wrong PIN is still there; the next digit begins a new one.
    const start = this.value().length >= length && key !== "Backspace" ? "" : this.value();
    const next = getNextPin(start, key, length);
    if (next === null) return false;
    this.value.set(next);
    if (next.length === length) this.completed.emit(next);
    return true;
  }
  protected onKeyDown(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    if (this.press(event.key)) event.preventDefault();
  }
}
