import { Component, booleanAttribute, computed, input, model, viewChild } from "@angular/core";
import {
  COMMON_CURRENCIES,
  getCurrencyOptions,
  type CurrencyGroup,
  type CurrencyGroupLabels,
} from "@nexa-ui/core";
import { NexaCombobox } from "../combobox/combobox";
import { NexaOption } from "../listbox/listbox";
import { INNER_ERROR, INNER_FIELD, NexaWrappedField } from "./finance-base";
import { NexaFlag } from "./flag";

/**
 * Search and choose a currency, by code, name, symbol or country.
 *
 *   <nexa-currency-picker label="Currency" [(value)]="currency" />
 */
@Component({
  selector: "nexa-currency-picker",
  imports: [NexaCombobox, NexaFlag, NexaOption],
  host: { class: "nexa-currency-picker" },
  template: `
    <nexa-combobox
      ${INNER_FIELD}
      ${INNER_ERROR}
      [options]="options()"
      [placeholder]="placeholder()"
      [clearable]="clearable()"
      [value]="value()"
      (valueChange)="change($event)"
    >
      @if (chosen(); as one) {
        <nexa-flag nexaPrefix [country]="one.country" />
      }
      <ng-template nexaOption let-option>
        <span class="nexa-currency">
          @if (!hideFlags()) {
            <nexa-flag [country]="option.country" />
          }
          <span class="nexa-currency__code">{{ option.value }}</span>
          <span class="nexa-currency__name">{{ option.description }}</span>
        </span>
      </ng-template>
    </nexa-combobox>
  `,
})
export class NexaCurrencyPicker extends NexaWrappedField {
  /** ISO codes to choose from. Default: about forty that are used most. */
  readonly currencies = input<readonly string[]>(COMMON_CURRENCIES);
  /** Such as "nl". Default: the language of the browser. */
  readonly locale = input<string>();
  /** Headings in the list. Default: "continent" for more than ten currencies, and else "none". */
  readonly groupBy = input<CurrencyGroup>();
  /** Other words for the headings, such as `{ europe: "Europa" }`. */
  readonly groupLabels = input<Partial<CurrencyGroupLabels>>();
  /** No flags. */
  readonly hideFlags = input(false, { transform: booleanAttribute });
  readonly clearable = input(false, { transform: booleanAttribute });
  /** Such as "EUR". Supports `[(value)]`. */
  readonly value = model<string | null>(null);

  private readonly inner = viewChild.required(NexaCombobox);
  protected readonly options = computed(() =>
    getCurrencyOptions(this.currencies(), this.locale(), {
      groupBy: this.groupBy(),
      labels: this.groupLabels(),
    }),
  );
  protected readonly chosen = computed(
    () => !this.hideFlags() && this.options().find((one) => one.value === this.value()),
  );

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
