import { Component, Directive, TemplateRef, inject, input } from "@angular/core";
import { getCategoryColor, getTransactionIconPath, type Transaction } from "@nexa-ui/core";
import { NexaPathIcon } from "../utils/icon";

/**
 * Your own picture, for a category that the kit doesn't have. In a TransactionList or SpendingBreakdown:
 * `<ng-template nexaCategoryIcon let-one>{{ one.category === "pets" ? "🐈" : "•" }}</ng-template>`
 */
@Directive({ selector: "ng-template[nexaCategoryIcon]" })
export class NexaCategoryIcon {
  /** @internal */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** The round picture before a transaction. Only used inside the kit. */
@Component({
  selector: "nexa-transaction-icon",
  imports: [NexaPathIcon],
  host: {
    class: "nexa-finance-icon nexa-finance-icon--category",
    "aria-hidden": "true",
    "[style.--nexa-category-color]": "getColor(transaction().category)",
  },
  template: `<ng-content>
    @if (transaction().image) {
      <img alt="" [src]="transaction().image" />
    } @else {
      <svg nexaPathIcon [d]="getPath(transaction().category)" />
    }
  </ng-content>`,
})
export class NexaTransactionIcon {
  readonly transaction = input.required<Transaction>();
  protected readonly getColor = getCategoryColor;
  protected readonly getPath = getTransactionIconPath;
}
