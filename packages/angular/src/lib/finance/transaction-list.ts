import { NgTemplateOutlet } from "@angular/common";
import { Component, Directive, booleanAttribute, computed, contentChild, input, output } from "@angular/core";
import {
  TRANSACTION_STATUS_COLORS,
  createId,
  cx,
  getFinanceBoxClassName,
  getTransactionLabels,
  getTransactionTime,
  groupTransactions,
  type Transaction,
  type TransactionLabels,
} from "@nexa-ui/core";
import { NexaBadge } from "../badge/badge";
import { NexaEmptyState } from "../empty-state/empty-state";
import { NexaSkeleton } from "../skeleton/skeleton";
import { NexaAmount } from "./amount";
import { NexaFinanceBox } from "./finance-base";
import { NexaCategoryIcon, NexaTransactionIcon } from "./transaction-icon";

/** Shown when there are no transactions: `<nexa-empty-state nexaTransactionsEmpty … />`. */
@Directive({ selector: "[nexaTransactionsEmpty]" })
export class NexaTransactionsEmpty {}

/**
 * Payments, grouped by day.
 *
 *   <nexa-transaction-list [transactions]="transactions" pressable (pressed)="open($event)" showTotals />
 */
@Component({
  selector: "nexa-transaction-list",
  imports: [NexaAmount, NexaBadge, NexaEmptyState, NexaSkeleton, NexaTransactionIcon, NgTemplateOutlet],
  host: { "[class]": "className()", "[attr.aria-busy]": "loading() || null" },
  template: `
    <ng-template #row let-one>
      @if (icon(); as custom) {
        <nexa-transaction-icon [transaction]="one"
          ><ng-container [ngTemplateOutlet]="custom.template" [ngTemplateOutletContext]="{ $implicit: one }"
        /></nexa-transaction-icon>
      } @else {
        <nexa-transaction-icon [transaction]="one" />
      }
      <span class="nexa-transaction__text">
        <span class="nexa-transaction__title">{{ one.title }}</span>
        <span class="nexa-transaction__detail">{{ getDetail(one) }}</span>
      </span>
      <span class="nexa-transaction__end">
        <nexa-amount
          sign="always"
          [value]="one.amount"
          [currency]="one.currency"
          [locale]="locale()"
          [color]="isStopped(one) ? 'none' : 'income'"
          [crossed]="isStopped(one)"
          [hideAmount]="hideAmounts()"
        />
        @if (getStatus(one); as status) {
          <span nexaBadge size="sm" variant="subtle" [color]="statusColors[status]">
            {{ texts().statuses[status] }}
          </span>
        }
      </span>
    </ng-template>
    @if (loading()) {
      <div role="status">
        <span class="nexa-visually-hidden">{{ texts().loading }}</span>
        @for (width of ["60%", "45%", "70%", "50%"]; track width) {
          <div class="nexa-transaction" aria-hidden="true">
            <nexa-skeleton variant="circular" width="40" height="40" />
            <span class="nexa-transaction__text"><nexa-skeleton variant="text" [width]="width" /></span>
            <nexa-skeleton variant="text" width="64" />
          </div>
        }
      </div>
    } @else if (days().length === 0) {
      <ng-content select="[nexaTransactionsEmpty]">
        <nexa-empty-state size="sm" [emptyTitle]="texts().empty" />
      </ng-content>
    } @else {
      @for (day of days(); track day.day) {
        <section class="nexa-transactions__day" [attr.aria-labelledby]="id + day.day">
          <div class="nexa-transactions__heading">
            <h3 [id]="id + day.day">{{ day.label }}</h3>
            @if (showTotals()) {
              <span class="nexa-transactions__total">
                <span class="nexa-visually-hidden">{{ texts().dayTotal }} </span>
                @for (one of day.totals; track one.currency) {
                  <nexa-amount
                    sign="always"
                    [value]="one.amount"
                    [currency]="one.currency"
                    [locale]="locale()"
                    [hideAmount]="hideAmounts()"
                  />
                }
              </span>
            }
          </div>
          <ul class="nexa-transactions__list" role="list">
            @for (one of day.transactions; track one.id) {
              <li>
                @if (pressable()) {
                  <button
                    type="button"
                    class="nexa-transaction nexa-transaction--pressable"
                    [class.nexa-transaction--selected]="one.id === selected()"
                    [attr.aria-current]="one.id === selected() || null"
                    (click)="pressed.emit(one)"
                  >
                    <ng-container [ngTemplateOutlet]="row" [ngTemplateOutletContext]="{ $implicit: one }" />
                  </button>
                } @else {
                  <div class="nexa-transaction">
                    <ng-container [ngTemplateOutlet]="row" [ngTemplateOutletContext]="{ $implicit: one }" />
                  </div>
                }
              </li>
            }
          </ul>
        </section>
      }
    }
    <ng-content />
  `,
})
export class NexaTransactionList extends NexaFinanceBox {
  readonly transactions = input.required<readonly Transaction[]>();
  /** Makes every row a button. */
  readonly pressable = input(false, { transform: booleanAttribute });
  /** Id of the one that is open. */
  readonly selected = input<string>();
  /** Adds up each day. */
  readonly showTotals = input(false, { transform: booleanAttribute });
  /** Headings stay at the top while you scroll. */
  readonly stickyDays = input(false, { transform: booleanAttribute });
  readonly hideAmounts = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  /** "2026-12-24", for a fixed "Today". */
  readonly today = input<string>();
  readonly locale = input<string>();
  readonly labels = input<Partial<TransactionLabels>>();
  readonly pressed = output<Transaction>();

  protected readonly icon = contentChild(NexaCategoryIcon);
  protected readonly id = createId("nexa-transactions");
  protected readonly statusColors = TRANSACTION_STATUS_COLORS;
  protected readonly texts = computed(() => getTransactionLabels(this.labels()));
  protected readonly days = computed(() =>
    groupTransactions(this.transactions(), {
      locale: this.locale(),
      today: this.today(),
      labels: this.labels(),
    }),
  );
  protected readonly className = computed(() =>
    cx(
      getFinanceBoxClassName("transactions", { variant: this.variant(), bordered: this.bordered() }),
      this.stickyDays() && "nexa-transactions--sticky",
    ),
  );

  protected isStopped(one: Transaction): boolean {
    return one.status === "failed" || one.status === "cancelled";
  }
  protected getStatus(one: Transaction) {
    return one.status && one.status !== "completed" ? one.status : null;
  }
  protected getDetail(one: Transaction): string {
    return [one.description, getTransactionTime(one.date, this.locale())].filter(Boolean).join(" · ");
  }
}
export const NEXA_TRANSACTION_LIST = [NexaTransactionList, NexaTransactionsEmpty, NexaCategoryIcon] as const;
