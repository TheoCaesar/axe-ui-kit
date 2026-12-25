import {
  Component,
  type ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  input,
  model,
  output,
  viewChild,
} from "@angular/core";
import { cleanTyped, getFormattedCaret, getInputClassName } from "@nexa-ui/core";
import { FIELD_FOOTER, FIELD_LABEL, NexaBoxField } from "../utils/field";

/** A field that puts spaces in what you type, and keeps the cursor in its place. Only used inside the kit. */
@Component({
  selector: "nexa-formatted-input",
  host: { "[class]": "className()" },
  template: `
    ${FIELD_LABEL}
    <div class="nexa-input__control">
      <span class="nexa-input__prefix"><ng-content select="[nexaPrefix]" /></span>
      <input
        #input
        type="text"
        class="nexa-input__native"
        spellcheck="false"
        [id]="ids().input"
        [value]="shown()"
        [disabled]="native().disabled"
        [readOnly]="native().readOnly"
        [required]="native().required"
        [attr.name]="name() ?? null"
        [attr.autocomplete]="autocomplete()"
        [attr.autocapitalize]="autocapitalize() ?? null"
        [attr.inputmode]="inputMode() ?? null"
        [attr.aria-invalid]="native()['aria-invalid'] ?? null"
        [attr.aria-describedby]="describedBy()"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.placeholder]="placeholder() ?? null"
        (input)="onInput($event)"
        (focus)="entered.emit()"
        (blur)="left.emit()"
      />
      <span class="nexa-input__suffix"><ng-content select="[nexaSuffix]" /></span>
    </div>
    ${FIELD_FOOTER}
  `,
})
export class NexaFormattedInput extends NexaBoxField {
  readonly clean = input<(text: string) => string>((text) => text);
  readonly format = input<(value: string) => string>((value) => value);
  readonly autocomplete = input("off");
  readonly autocapitalize = input<string>();
  readonly inputMode = input<string>();
  /** Without spaces. */
  readonly value = model("");
  readonly entered = output<void>();
  readonly left = output<void>();

  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>("input");
  private readonly injector = inject(Injector);
  protected readonly shown = computed(() => this.format()(this.value()));
  protected readonly className = computed(() => getInputClassName(this.field()));

  focus(): void {
    this.input().nativeElement.focus();
  }
  writeValue(value: unknown): void {
    this.value.set((value as string | null) ?? "");
  }
  protected onInput(event: Event): void {
    const field = this.input().nativeElement;
    const deleting = (event as InputEvent).inputType?.startsWith("delete") ?? false;
    const next = cleanTyped(field.value, this.shown(), this.clean(), deleting);
    const text = this.format()(next);
    const at = getFormattedCaret(field.value, field.selectionStart ?? field.value.length, text, deleting);
    const show = () => {
      // Also when the value stays the same, such as after removing only a space.
      if (field.value !== this.shown()) field.value = this.shown();
      field.setSelectionRange(at, at);
    };
    if (next !== this.value()) {
      this.value.set(next);
      this.onChange(next);
      afterNextRender(show, { injector: this.injector });
    } else show();
  }
}
