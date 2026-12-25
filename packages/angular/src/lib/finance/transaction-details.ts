import { Component, booleanAttribute, computed, input } from "@angular/core";
import {
  TRANSACTION_STATUS_COLORS,
  cx,
  getCategoryLabel,
  getFinanceBoxClassName,
  getTransactionDate,
  getTransactionLabels,
  type Transaction,
  type TransactionLabels,
} from "@nexa-ui/core";
import { NexaBadge } from "../badge/badge";
import { NexaCopyButton } from "../copy-button/copy-button";
import { NexaAmount } from "./amount";
import { NEXA_DESCRIPTION_LIST } from "./description-list";
import { NexaFinanceBox } from "./finance-base";
import { NexaTransactionIcon } from "./transaction-icon";

/**
 * Everything about one payment. With `receipt` it is a receipt.
 *
 *   <nexa-transaction-details [transaction]="payment">
 *     <button nexaButton nexaTransactionAction>Report a problem</button>
 *   </nexa-transaction-details>
 *
 * `nexaTransactionAction` puts buttons at the bottom, which aren't printed. `nexaTransactionBrand` puts a logo on the
 * receipt.
 */
@Component({
  selector: "nexa-transaction-details",
  imports: [NexaAmount, NexaBadge, NexaCopyButton, NexaTransactionIcon, ...NEXA_DESCRIPTION_LIST],
  host: { role: "group", "[class]": "className()", "[attr.aria-label]": "label()" },
  template: `
    @if (receipt()) {
      <div class="nexa-transaction-details__brand">
        <span
          ><ng-content select="[nexaTransactionBrand]">{{ brand() }}</ng-content></span
        >
        <span>{{ texts().receipt }}</span>
      </div>
    }
    <div class="nexa-transaction-details__header">
      @if (!receipt()) {
        <nexa-transaction-icon [transaction]="transaction()" />
      }
      <nexa-amount
        size="xl"
        smallCents
        [value]="transaction().amount"
        [currency]="transaction().currency"
        [locale]="locale()"
        [sign]="receipt() ? 'never' : 'always'"
        [color]="stopped() ? 'muted' : 'none'"
      />
      <span class="nexa-transaction-details__title">{{ transaction().title }}</span>
      <span nexaBadge variant="subtle" [color]="statusColors[status()]">{{
        texts().statuses[status()]
      }}</span>
      @if (stopped()) {
        <span class="nexa-transaction-details__note">{{ texts().notMoved }}</span>
      }
    </div>
    <dl nexaDescriptionList divided>
      <div nexaDescriptionItem [label]="texts().date">{{ date() }}</div>
      @if (category() && !receipt()) {
        <div nexaDescriptionItem [label]="texts().category">{{ category() }}</div>
      }
      @if (transaction().description) {
        <div nexaDescriptionItem [label]="texts().description">{{ transaction().description }}</div>
      }
      @for (item of items(); track item.label) {
        <div nexaDescriptionItem [label]="item.label">{{ item.value }}</div>
      }
      @if (transaction().reference; as reference) {
        <div nexaDescriptionItem [label]="texts().reference">
          {{ reference }}
          @if (!receipt()) {
            <button
              nexaCopyButton
              nexaDescriptionAction
              size="sm"
              variant="ghost"
              iconOnly
              [copyValue]="reference"
              [labels]="{ copy: texts().copyReference }"
            ></button>
          }
        </div>
      }
    </dl>
    <ng-content />
    <div class="nexa-transaction-details__actions"><ng-content select="[nexaTransactionAction]" /></div>
  `,
})
export class NexaTransactionDetails extends NexaFinanceBox {
  readonly transaction = input.required<Transaction>();
  /** Looks like a paper receipt, for printing or sharing. */
  readonly receipt = input(false, { transform: booleanAttribute });
  /** On the receipt: name of the bank or shop. */
  readonly brand = input<string>();
  /** More rows, below the ones of the transaction. */
  readonly items = input<readonly { label: string; value: string }[]>([]);
  readonly locale = input<string>();
  readonly labels = input<Partial<TransactionLabels>>();

  protected readonly statusColors = TRANSACTION_STATUS_COLORS;
  protected readonly texts = computed(() => getTransactionLabels(this.labels()));
  protected readonly status = computed(() => this.transaction().status ?? "completed");
  protected readonly stopped = computed(() => ["failed", "cancelled"].includes(this.status()));
  protected readonly date = computed(() => getTransactionDate(this.transaction().date, this.locale()));
  protected readonly category = computed(() => {
    const { category } = this.transaction();
    return category ? getCategoryLabel(category, this.texts()) : null;
  });
  protected readonly label = computed(
    () => `${this.receipt() ? `${this.texts().receipt}, ` : ""}${this.transaction().title}`,
  );
  protected readonly className = computed(() =>
    cx(
      getFinanceBoxClassName("transaction-details", { variant: this.variant(), bordered: this.bordered() }),
      this.receipt() && "nexa-transaction-details--receipt",
    ),
  );
}
