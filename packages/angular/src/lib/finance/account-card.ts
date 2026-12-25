import { Component, booleanAttribute, computed, input, output } from "@angular/core";
import {
  ACCOUNT_ICON_PATHS,
  ACCOUNT_LABELS,
  AMOUNT_HIDDEN_LABEL,
  cx,
  getFinanceBoxClassName,
  maskNumber,
  type AccountLabels,
  type BankAccount,
} from "@nexa-ui/core";
import { NexaPathIcon } from "../utils/icon";
import { NexaAmount } from "./amount";
import { NexaFinanceBox } from "./finance-base";

/**
 * An account with its balance.
 *
 *   <nexa-account-card [account]="account" pressable [selected]="account.id === id()" (pressed)="id.set(account.id)">
 *     <nexa-sparkline nexaAccountChart [data]="history" />
 *     <button nexaButton size="sm">Transfer</button>
 *   </nexa-account-card>
 *
 * `nexaAccountIcon` replaces the icon, `nexaAccountAction` comes right of the name, `nexaAccountChart` right of the
 * balance, and the rest below it.
 */
@Component({
  selector: "nexa-account-card",
  imports: [NexaAmount, NexaPathIcon],
  host: { "[class]": "className()" },
  template: `
    <div class="nexa-account__header">
      <span class="nexa-finance-icon" aria-hidden="true">
        <ng-content select="[nexaAccountIcon]"><svg nexaPathIcon [d]="iconPath()" /></ng-content>
      </span>
      <div class="nexa-account__heading">
        @if (href()) {
          <a
            class="nexa-account__name nexa-account__link"
            [href]="href()"
            [attr.aria-current]="selected() || null"
            (click)="pressed.emit($event)"
            >{{ account().name }}</a
          >
        } @else if (pressable()) {
          <button
            type="button"
            class="nexa-account__name nexa-account__link"
            [disabled]="!!account().disabled"
            [attr.aria-pressed]="selected()"
            (click)="pressed.emit($event)"
          >
            {{ account().name }}
          </button>
        } @else {
          <span class="nexa-account__name">{{ account().name }}</span>
        }
        @if (short(); as number) {
          <span class="nexa-account__number">
            <span aria-hidden="true">{{ number }}</span>
            <span class="nexa-visually-hidden">{{ texts().ending(number.slice(3)) }}</span>
          </span>
        }
      </div>
      <div class="nexa-account__action"><ng-content select="[nexaAccountAction]" /></div>
    </div>
    <div class="nexa-account__money">
      <div>
        <nexa-amount
          size="lg"
          [value]="account().balance"
          [currency]="account().currency"
          [locale]="locale()"
          [hideAmount]="hideBalance()"
          [hiddenLabel]="hiddenLabel()"
        />
        @if (account().available !== undefined) {
          <div class="nexa-account__available">
            {{ texts().available }}
            <nexa-amount
              [value]="account().available"
              [currency]="account().currency"
              [locale]="locale()"
              [hideAmount]="hideBalance()"
              [hiddenLabel]="hiddenLabel()"
            />
          </div>
        }
      </div>
      <div class="nexa-account__chart"><ng-content select="[nexaAccountChart]" /></div>
    </div>
    <div class="nexa-account__footer"><ng-content /></div>
  `,
})
export class NexaAccountCard extends NexaFinanceBox {
  readonly account = input.required<BankAccount>();
  /** Dots in place of the money. */
  readonly hideBalance = input(false, { transform: booleanAttribute });
  readonly hiddenLabel = input(AMOUNT_HIDDEN_LABEL);
  /** Makes the whole card a button. Other buttons on it keep working. */
  readonly pressable = input(false, { transform: booleanAttribute });
  /** Makes the whole card a link. */
  readonly href = input<string>();
  readonly selected = input(false, { transform: booleanAttribute });
  readonly locale = input<string>();
  readonly labels = input<Partial<AccountLabels>>();
  readonly pressed = output<MouseEvent>();

  protected readonly texts = computed(() => ({ ...ACCOUNT_LABELS, ...this.labels() }));
  protected readonly iconPath = computed(() => ACCOUNT_ICON_PATHS[this.account().kind ?? "current"]);
  protected readonly short = computed(() => {
    const { number } = this.account();
    return number ? maskNumber(number, { short: true }) : null;
  });
  protected readonly className = computed(() =>
    cx(
      getFinanceBoxClassName("account", { variant: this.variant(), bordered: this.bordered() }),
      (this.pressable() || !!this.href()) && "nexa-account--pressable",
      this.selected() && "nexa-account--selected",
    ),
  );
}
