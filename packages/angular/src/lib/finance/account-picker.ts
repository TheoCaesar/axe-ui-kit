import { NgTemplateOutlet } from "@angular/common";
import { Component, booleanAttribute, computed, input, model, viewChild } from "@angular/core";
import { ACCOUNT_ICON_PATHS, getAccountOptions, type AccountLabels, type BankAccount } from "@nexa-ui/core";
import { NexaOption } from "../listbox/listbox";
import { NexaSelect, NexaSelectValue } from "../select/select";
import { optionalNumber } from "../utils/floating";
import { NexaPathIcon } from "../utils/icon";
import { INNER_ERROR, INNER_FIELD, NexaWrappedField } from "./finance-base";

/**
 * Choose one of your accounts. Each one shows what is on it.
 *
 *   <nexa-account-picker label="From" [accounts]="accounts" [(value)]="from" />
 */
@Component({
  selector: "nexa-account-picker",
  imports: [NexaOption, NexaPathIcon, NexaSelect, NexaSelectValue, NgTemplateOutlet],
  host: { class: "nexa-account-picker" },
  template: `
    <ng-template #row let-option>
      <span class="nexa-account-option">
        <span class="nexa-finance-icon nexa-finance-icon--sm" aria-hidden="true">
          <svg nexaPathIcon [d]="getIconPath(option.account)" />
        </span>
        <span class="nexa-account-option__text">
          <span class="nexa-account-option__name">{{ option.label }}</span>
          <span class="nexa-account-option__detail">{{ option.description }}</span>
        </span>
        <span class="nexa-account-option__balance">{{ option.balance }}</span>
      </span>
    </ng-template>
    <nexa-select
      ${INNER_FIELD}
      ${INNER_ERROR}
      [clearable]="clearable()"
      [placeholder]="placeholder() ?? 'Choose an account'"
      [options]="options()"
      [value]="value()"
      (valueChange)="change($event)"
    >
      <ng-template nexaSelectValue let-chosen>
        <ng-container [ngTemplateOutlet]="row" [ngTemplateOutletContext]="{ $implicit: chosen[0] }" />
      </ng-template>
      <ng-template nexaOption let-option>
        <ng-container [ngTemplateOutlet]="row" [ngTemplateOutletContext]="{ $implicit: option }" />
      </ng-template>
    </nexa-select>
  `,
})
export class NexaAccountPicker extends NexaWrappedField {
  readonly accounts = input.required<readonly BankAccount[]>();
  /** Accounts that have less than this can't be chosen. */
  readonly amount = input<number | null | undefined, unknown>(undefined, {
    transform: (value) => (value === null ? null : optionalNumber(value as string | undefined)),
  });
  readonly clearable = input(false, { transform: booleanAttribute });
  readonly locale = input<string>();
  readonly labels = input<Partial<AccountLabels>>();
  /** The id of the account. Supports `[(value)]`. */
  readonly value = model<string | null>(null);

  private readonly inner = viewChild.required(NexaSelect);
  protected readonly getIconPath = (one: BankAccount) => ACCOUNT_ICON_PATHS[one.kind ?? "current"];
  protected readonly options = computed(() =>
    getAccountOptions(this.accounts(), {
      amount: this.amount(),
      locale: this.locale(),
      labels: this.labels(),
    }),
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
