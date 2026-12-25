import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  signal,
} from "@angular/core";
import {
  APPROVED_ICON_PATH,
  EMPTY_TRANSFER,
  TRANSFER_LABELS,
  TRANSFER_STEPS,
  checkTransfer,
  formatMoney,
  getErrorText,
  getFinanceBoxClassName,
  getSpendable,
  getToday,
  getTransactionDate,
  isPlanned,
  type BankAccount,
  type Payee,
  type Transfer,
  type TransferDraft,
  type TransferLabels,
  type TransferRules,
} from "@nexa-ui/core";
import { NexaAlert } from "../alert/alert";
import { NexaButton } from "../button/button";
import { NexaDatePicker } from "../date-picker/date-picker";
import { NexaInput } from "../input/input";
import { NEXA_STEPPER } from "../stepper/stepper";
import { optionalNumber } from "../utils/floating";
import { NexaPathIcon } from "../utils/icon";
import { NexaAccountPicker } from "./account-picker";
import { NexaAmount } from "./amount";
import { NexaAmountInput } from "./amount-input";
import { NEXA_DESCRIPTION_LIST } from "./description-list";
import { NexaFinanceBox } from "./finance-base";
import { NexaPayeePicker } from "./payee-picker";

/**
 * Sends money in three steps: fill in, look at it once more, done.
 *
 *   <nexa-transfer-form [accounts]="accounts" [payees]="payees" [send]="send" />
 *
 * `send` is a function, because the form waits for its answer: `send = (transfer: Transfer) => this.api.send(transfer);`
 * What you put inside comes on the last screen, such as a link to the receipt.
 */
@Component({
  selector: "nexa-transfer-form",
  imports: [
    NexaAccountPicker,
    NexaAlert,
    NexaAmount,
    NexaAmountInput,
    NexaButton,
    NexaDatePicker,
    NexaInput,
    NexaPathIcon,
    NexaPayeePicker,
    ...NEXA_DESCRIPTION_LIST,
    ...NEXA_STEPPER,
  ],
  host: { role: "group", "[class]": "className()", "[attr.aria-label]": "texts().title" },
  template: `
    <nexa-stepper size="sm" [value]="step() === 2 ? 3 : step()">
      <ol nexaStepperList [attr.aria-label]="texts().title">
        @for (one of steps; track one) {
          <li nexaStep [label]="texts().steps[one]"></li>
        }
      </ol>
      <div [nexaStepperPanel]="0">
        <form class="nexa-transfer__fields" novalidate (submit)="$event.preventDefault(); review()">
          <span data-step="0" tabindex="-1" class="nexa-transfer__start">{{ texts().title }}</span>
          <nexa-account-picker
            fullWidth
            [label]="texts().from"
            [accounts]="accounts()"
            [locale]="locale()"
            [value]="draft().from"
            (valueChange)="change({ from: $event })"
            [invalid]="!!errors().from"
            [errorText]="errors().from"
          />
          <nexa-payee-picker
            fullWidth
            showRecent
            [label]="texts().to"
            [payees]="payees()"
            [value]="draft().to"
            (valueChange)="change({ to: $event })"
            [addable]="canAddPayee()"
            (add)="addPayee.emit()"
            [invalid]="!!errors().to"
            [errorText]="errors().to"
          />
          <nexa-amount-input
            fullWidth
            [label]="texts().amount"
            [locale]="locale()"
            [currency]="account()?.currency ?? accounts()[0]?.currency ?? 'EUR'"
            [available]="available()"
            [tooMuchText]="texts().balanceError"
            [value]="draft().amount"
            (valueChange)="change({ amount: $event })"
            [invalid]="!!errors().amount"
            [errorText]="errors().amount"
          />
          <nexa-input
            fullWidth
            maxLength="140"
            [label]="texts().reference"
            [helperText]="texts().referenceHelp"
            [value]="draft().reference"
            (valueChange)="change({ reference: $event })"
          />
          @if (!hideDate()) {
            <nexa-date-picker
              fullWidth
              [label]="texts().date"
              [helperText]="draft().date ? undefined : texts().now"
              [min]="today"
              [locale]="locale()"
              [value]="draft().date"
              (valueChange)="change({ date: $event })"
            />
          }
          <div class="nexa-finance-actions">
            <button nexaButton type="submit">{{ texts().next }}</button>
          </div>
        </form>
      </div>
      <div [nexaStepperPanel]="1">
        <h2 data-step="1" tabindex="-1" class="nexa-finance-title">{{ texts().reviewTitle }}</h2>
        @if (transfer(); as one) {
          <nexa-amount
            size="xl"
            smallCents
            [value]="one.amount"
            [currency]="one.currency"
            [locale]="locale()"
          />
          <dl nexaDescriptionList divided>
            <div nexaDescriptionItem [label]="texts().from" [hint]="one.from.number">{{ one.from.name }}</div>
            <div nexaDescriptionItem [label]="texts().to" [hint]="one.to.number">{{ one.to.name }}</div>
            @if (one.reference) {
              <div nexaDescriptionItem [label]="texts().reference">{{ one.reference }}</div>
            }
            <div nexaDescriptionItem [label]="texts().date">{{ day() ?? texts().now }}</div>
            @if (getFee()) {
              <div nexaDescriptionItem [label]="texts().fee">
                {{ one.fee > 0 ? money(one.fee) : texts().free }}
              </div>
            }
            @if (one.fee > 0) {
              <div nexaDescriptionItem [label]="texts().total">
                <strong>{{ money(one.amount + one.fee) }}</strong>
              </div>
            }
          </dl>
        }
        @if (failed()) {
          <nexa-alert status="danger">{{ failed() }}</nexa-alert>
        }
        <div class="nexa-finance-actions">
          <button nexaButton type="button" variant="secondary" [disabled]="busy()" (click)="goTo(0)">
            {{ texts().back }}
          </button>
          <button nexaButton type="button" [loading]="busy()" (click)="submit()">
            {{ texts().confirm }}
          </button>
        </div>
      </div>
      <div nexaStepperPanel="complete">
        <div class="nexa-finance-result">
          <span class="nexa-finance-result__icon" aria-hidden="true">
            <svg nexaPathIcon [d]="donePath" />
          </span>
          <h2 data-step="2" tabindex="-1" class="nexa-finance-title">{{ texts().doneTitle }}</h2>
          <p>{{ doneText() }}</p>
          <ng-content />
          <button nexaButton type="button" variant="secondary" (click)="again()">{{ texts().again }}</button>
        </div>
      </div>
    </nexa-stepper>
  `,
})
export class NexaTransferForm extends NexaFinanceBox {
  readonly accounts = input.required<readonly BankAccount[]>();
  readonly payees = input.required<readonly Payee[]>();
  /** Sends it. Return a promise; throw an Error with a text when it didn't work. */
  readonly send = input.required<(transfer: Transfer) => void | Promise<void>>();
  readonly min = input(undefined, { transform: optionalNumber });
  readonly max = input(undefined, { transform: optionalNumber });
  /** Costs, on top of the amount. */
  readonly getFee = input<TransferRules["getFee"]>();
  /** What is filled in. Supports `[(value)]`. */
  readonly value = model<Partial<TransferDraft>>({});
  /** Shows a button for somebody new. */
  readonly canAddPayee = input(false, { transform: booleanAttribute });
  /** No field for a day in the future. */
  readonly hideDate = input(false, { transform: booleanAttribute });
  readonly locale = input<string>();
  readonly labels = input<Partial<TransferLabels>>();
  readonly addPayee = output<void>();

  protected readonly steps = TRANSFER_STEPS;
  protected readonly donePath = APPROVED_ICON_PATH;
  protected readonly today = getToday();
  protected readonly step = signal(0);
  private readonly tried = signal(false);
  protected readonly busy = signal(false);
  protected readonly failed = signal("");
  private readonly sent = signal<Transfer | null>(null);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  protected readonly texts = computed(() => ({ ...TRANSFER_LABELS, ...this.labels() }));
  protected readonly draft = computed<TransferDraft>(() => {
    const accounts = this.accounts();
    // With one account there is nothing to choose.
    return { ...EMPTY_TRANSFER, from: accounts.length === 1 ? accounts[0]!.id : null, ...this.value() };
  });
  private readonly checked = computed(() =>
    checkTransfer(
      this.draft(),
      {
        accounts: this.accounts(),
        payees: this.payees(),
        min: this.min(),
        max: this.max(),
        getFee: this.getFee(),
        locale: this.locale(),
      },
      this.labels(),
    ),
  );
  protected readonly errors = computed(() => (this.tried() ? this.checked().errors : {}));
  /** What was sent stays on the last screen, also when the balance has changed. */
  protected readonly transfer = computed(() => this.sent() ?? this.checked().transfer);
  protected readonly account = computed(() => this.accounts().find((one) => one.id === this.draft().from));
  protected readonly available = computed(() => {
    const account = this.account();
    return account && getSpendable(account);
  });
  protected readonly day = computed(() => {
    const date = this.transfer()?.date ?? null;
    return isPlanned(date) ? getTransactionDate(date, this.locale()) : null;
  });
  protected readonly doneText = computed(() => {
    const [transfer, day, texts] = [this.transfer(), this.day(), this.texts()];
    if (!transfer) return "";
    const amount = this.money(transfer.amount);
    return day ? texts.plannedText(amount, transfer.to.name, day) : texts.doneText(amount, transfer.to.name);
  });
  protected readonly className = computed(() =>
    getFinanceBoxClassName("transfer", { variant: this.variant(), bordered: this.bordered() }),
  );

  protected money(amount: number): string {
    return formatMoney(amount, { currency: this.transfer()?.currency ?? "EUR", locale: this.locale() });
  }
  protected change(next: Partial<TransferDraft>): void {
    this.value.set({ ...this.draft(), ...next });
  }
  protected goTo(step: number): void {
    this.step.set(step);
    // The button that was pressed is gone, so the next heading gets the focus.
    this.focusAfter(`[data-step="${step}"]`);
  }
  private focusAfter(selector: string): void {
    const focus = () => this.host.querySelector<HTMLElement>(selector)?.focus();
    afterNextRender(focus, { injector: this.injector });
  }
  protected review(): void {
    this.tried.set(true);
    if (this.checked().transfer) this.goTo(1);
    else this.focusAfter('[aria-invalid="true"]');
  }
  protected async submit(): Promise<void> {
    const transfer = this.checked().transfer;
    if (!transfer || this.busy()) return;
    this.busy.set(true);
    this.failed.set("");
    try {
      await this.send()(transfer);
      this.sent.set(transfer);
      this.goTo(2);
    } catch (reason) {
      this.failed.set(getErrorText(reason, this.texts().failed));
    } finally {
      this.busy.set(false);
    }
  }
  protected again(): void {
    this.value.set({ ...EMPTY_TRANSFER, from: this.draft().from });
    this.sent.set(null);
    this.tried.set(false);
    this.goTo(0);
  }
}
