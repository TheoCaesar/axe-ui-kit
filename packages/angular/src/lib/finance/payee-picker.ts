import { Component, booleanAttribute, computed, input, model, output, viewChild } from "@angular/core";
import { PAYEE_LABELS, getPayeeOptions, type Payee, type PayeeLabels } from "@nexa-ui/core";
import { NexaAvatar } from "../avatar/avatar";
import { NexaButton } from "../button/button";
import { NexaCombobox } from "../combobox/combobox";
import { NexaOption } from "../listbox/listbox";
import { INNER_ERROR, INNER_FIELD, NexaWrappedField } from "./finance-base";

/**
 * Who gets the money. Search by name, number or bank.
 *
 *   <nexa-payee-picker [payees]="payees" [(value)]="to" showRecent addable (add)="openForm()" />
 */
@Component({
  selector: "nexa-payee-picker",
  imports: [NexaAvatar, NexaButton, NexaCombobox, NexaOption],
  host: { class: "nexa-payee-picker", "[class.nexa-payee-picker--full-width]": "fullWidth()" },
  template: `
    <nexa-combobox
      ${INNER_FIELD}
      ${INNER_ERROR}
      [clearable]="clearable()"
      [placeholder]="placeholder() ?? texts().placeholder"
      [emptyText]="texts().empty"
      [options]="options()"
      [value]="value()"
      (valueChange)="change($event)"
    >
      @if (chosen(); as one) {
        <nexa-avatar nexaPrefix size="xs" [name]="one.name" [src]="one.image" />
      }
      <ng-template nexaOption let-option>
        <span class="nexa-payee">
          <span aria-hidden="true"
            ><nexa-avatar size="sm" [name]="option.payee.name" [src]="option.payee.image"
          /></span>
          <span class="nexa-payee__text">
            <span class="nexa-payee__name">{{ option.label }}</span>
            <span class="nexa-payee__detail">{{ option.description }}</span>
          </span>
        </span>
      </ng-template>
    </nexa-combobox>
    @if (recent().length || addable()) {
      <div class="nexa-payee-picker__quick">
        @for (one of recent(); track one.id) {
          <button
            type="button"
            class="nexa-payee-picker__person"
            [attr.aria-pressed]="one.id === value()"
            [disabled]="locked()"
            (click)="change(one.id)"
          >
            <span aria-hidden="true"><nexa-avatar [name]="one.name" [src]="one.image" /></span>
            <span>{{ one.name.split(" ")[0] }}</span>
          </button>
        }
        @if (addable()) {
          <button
            nexaButton
            type="button"
            size="sm"
            variant="ghost"
            [disabled]="locked()"
            (click)="add.emit()"
          >
            + {{ texts().add }}
          </button>
        }
      </div>
    }
  `,
})
export class NexaPayeePicker extends NexaWrappedField {
  readonly payees = input.required<readonly Payee[]>();
  /** Buttons for people who were paid not long ago (`recent` in your data). */
  readonly showRecent = input(false, { transform: booleanAttribute });
  /** Shows a button for somebody new. */
  readonly addable = input(false, { transform: booleanAttribute });
  readonly clearable = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<PayeeLabels>>();
  /** The id of the payee. Supports `[(value)]`. */
  readonly value = model<string | null>(null);
  /** The button for somebody new was pressed. */
  readonly add = output<void>();

  private readonly inner = viewChild.required(NexaCombobox);
  protected readonly texts = computed(() => ({ ...PAYEE_LABELS, ...this.labels() }));
  protected readonly options = computed(() => getPayeeOptions(this.payees(), this.labels()));
  protected readonly chosen = computed(() => this.payees().find((one) => one.id === this.value()));
  protected readonly recent = computed(() =>
    this.showRecent() ? this.payees().filter((one) => one.recent && !one.disabled) : [],
  );

  protected override getDefaultLabel(): string | undefined {
    return this.ariaLabel() ? undefined : this.texts().label;
  }
  focus(): void {
    this.inner().focus();
  }
  writeValue(value: unknown): void {
    this.value.set((value as string | null) ?? null);
  }
  protected change(value: string | null): void {
    this.value.set(value);
    this.onChange(value);
  }
}
