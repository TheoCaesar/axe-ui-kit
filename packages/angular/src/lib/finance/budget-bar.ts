import { Component, booleanAttribute, computed, input, numberAttribute } from "@angular/core";
import { createId, cx, getBudget, type BudgetLabels } from "@nexa-ui/core";
import { optionalNumber } from "../utils/floating";
import { optionalBoolean } from "./finance-base";

/**
 * How much of a budget or limit is used. It turns orange near the end, and red when it is over.
 *
 *   <nexa-budget-bar label="Groceries" [spent]="320" [limit]="400" currency="EUR" />
 *
 * `nexaBudgetIcon` puts an icon before the name.
 */
@Component({
  selector: "nexa-budget-bar",
  host: { "[class]": "className()", "[style.--nexa-budget-color]": "color() || null" },
  template: `
    <div class="nexa-budget__top">
      <span class="nexa-budget__icon" aria-hidden="true"><ng-content select="[nexaBudgetIcon]" /></span>
      <span [id]="labelId" class="nexa-budget__label">{{ label() }}</span>
      <span class="nexa-budget__status" aria-hidden="true">{{ view().status }}</span>
    </div>
    <div
      class="nexa-budget__track"
      role="meter"
      aria-valuemin="0"
      aria-valuemax="100"
      [attr.aria-labelledby]="labelId"
      [attr.aria-valuenow]="now()"
      [attr.aria-valuetext]="view().spoken"
    >
      <span class="nexa-budget__bar" [style.inline-size.%]="view().percent"></span>
      @if (view().mark !== null) {
        <span class="nexa-budget__mark" [style.inset-inline-start.%]="view().mark"></span>
      }
    </div>
    @if (!compact()) {
      <div class="nexa-budget__amounts" aria-hidden="true">{{ view().amounts }}</div>
    }
  `,
})
export class NexaBudgetBar {
  readonly spent = input.required({ transform: numberAttribute });
  readonly limit = input.required({ transform: numberAttribute });
  readonly currency = input.required<string>();
  /** From this percentage on it is orange. */
  readonly warnAt = input(undefined, { transform: optionalNumber });
  /** How far the month is, from 0 to 1. Draws a line there. */
  readonly elapsed = input(undefined, { transform: optionalNumber });
  readonly locale = input<string>();
  /** What the budget is for, such as "Groceries" or "Daily limit". */
  readonly label = input.required<string>();
  /** Colour of the bar while there is enough left. Any CSS colour. */
  readonly color = input<string>();
  /** Only the name and the bar. */
  readonly compact = input(false, { transform: booleanAttribute });
  /** €1.2K in place of €1,200. */
  readonly shortAmounts = input(false, { transform: booleanAttribute });
  /** Letter of a short amount: K and M, or with `false` k and m. Default: as the language writes it. */
  readonly uppercase = input(undefined, { transform: optionalBoolean });
  readonly labels = input<Partial<BudgetLabels>>();

  protected readonly labelId = createId("nexa-budget");
  protected readonly view = computed(() =>
    getBudget(
      {
        spent: this.spent(),
        limit: this.limit(),
        currency: this.currency(),
        warnAt: this.warnAt(),
        elapsed: this.elapsed(),
        locale: this.locale(),
        shortAmounts: this.shortAmounts(),
        uppercase: this.uppercase(),
      },
      this.labels(),
    ),
  );
  protected readonly now = computed(() => Math.round(this.view().percent));
  protected readonly className = computed(() =>
    cx("nexa-budget", `nexa-budget--${this.view().state}`, this.compact() && "nexa-budget--compact"),
  );
}
