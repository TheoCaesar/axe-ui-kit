import {
  Component,
  afterRenderEffect,
  booleanAttribute,
  computed,
  input,
  output,
  signal,
} from "@angular/core";
import {
  APPROVAL_LABELS,
  APPROVED_ICON_PATH,
  SHIELD_ICON_PATH,
  createId,
  getErrorText,
  getFinanceBoxClassName,
  runCountdown,
  type ApprovalLabels,
} from "@nexa-ui/core";
import { NexaAlert } from "../alert/alert";
import { NexaButton } from "../button/button";
import { NexaCodeInput } from "../code-input/code-input";
import { optionalNumber } from "../utils/floating";
import { NexaPathIcon } from "../utils/icon";
import { NexaAmount } from "./amount";
import { NEXA_DESCRIPTION_LIST } from "./description-list";
import { NexaFinanceBox } from "./finance-base";

const numberOr = (fallback: number) => (value: number | string | undefined) =>
  optionalNumber(value) ?? fallback;

/**
 * Says what will be paid, and asks for a one-time code.
 *
 *   <nexa-transaction-approval amount="250" currency="EUR" sentTo="+31 •••• 78" [approve]="check" [resend]="send" />
 *
 * `approve` and `resend` are functions, because the component waits for their answer:
 * `check = async (code: string) => (await this.api.check(code)).ok;`
 */
@Component({
  selector: "nexa-transaction-approval",
  imports: [NexaAlert, NexaAmount, NexaButton, NexaCodeInput, NexaPathIcon, ...NEXA_DESCRIPTION_LIST],
  host: { role: "group", "[class]": "className()", "[attr.aria-labelledby]": "titleId" },
  template: `
    <div class="nexa-approval__header">
      <span class="nexa-finance-icon" aria-hidden="true">
        <svg nexaPathIcon [d]="status() === 'approved' ? approvedPath : shieldPath" />
      </span>
      <h2 [id]="titleId" class="nexa-finance-title">{{ texts().title }}</h2>
      @if (amount() !== undefined) {
        <nexa-amount size="xl" smallCents [value]="amount()!" [currency]="currency()" [locale]="locale()" />
      }
    </div>
    @if (items().length) {
      <dl nexaDescriptionList divided>
        @for (item of items(); track item.label) {
          <div nexaDescriptionItem [label]="item.label">{{ item.value }}</div>
        }
      </dl>
    }
    <ng-content />
    @if (status() === "approved") {
      <nexa-alert status="success">{{ texts().approved }}</nexa-alert>
    } @else {
      <form class="nexa-approval__form" (submit)="$event.preventDefault(); check(code())">
        <nexa-code-input
          [label]="texts().code"
          [length]="codeLength()"
          [(value)]="code"
          (completed)="check($event)"
          [disabled]="stopped()"
          [readOnly]="status() === 'checking'"
          [invalid]="!!problem()"
          [errorText]="problem()"
          [helperText]="hint()"
        />
        <button
          nexaButton
          type="submit"
          fullWidth
          [loading]="status() === 'checking'"
          [disabled]="code().length < codeLength() || stopped()"
        >
          {{ texts().approve }}
        </button>
      </form>
      <div class="nexa-approval__more">
        @if (rejectable()) {
          <button nexaButton type="button" size="sm" variant="ghost" color="danger" (click)="rejected.emit()">
            {{ texts().reject }}
          </button>
        }
        @if (resend()) {
          <button
            nexaButton
            type="button"
            size="sm"
            variant="ghost"
            [disabled]="waiting()"
            (click)="sendAgain()"
          >
            {{ waiting() ? texts().resendIn(wait()) : texts().resend }}
          </button>
        }
      </div>
    }
  `,
})
export class NexaTransactionApproval extends NexaFinanceBox {
  readonly amount = input(undefined, { transform: optionalNumber });
  readonly currency = input("EUR");
  /** What they are saying yes to, such as who gets the money. */
  readonly items = input<readonly { label: string; value: string }[]>([]);
  /** Where the code went, such as "+31 •••• 78". */
  readonly sentTo = input<string>();
  readonly codeLength = input(6, { transform: numberOr(6) });
  /** Checks the code on your server. Return `false`, or throw an Error with a text, when it is wrong. */
  readonly approve = input.required<(code: string) => boolean | void | Promise<boolean | void>>();
  /** Sends another code. */
  readonly resend = input<() => void | Promise<void>>();
  /** Shows a button for people who didn't ask for this payment. */
  readonly rejectable = input(false, { transform: booleanAttribute });
  /** Seconds before another code can be asked. */
  readonly resendAfter = input(30, { transform: numberOr(30) });
  /** Seconds that a code can be used. */
  readonly expiresIn = input(undefined, { transform: optionalNumber });
  /** Wrong codes until it stops. Your server has to count too. */
  readonly maxAttempts = input(3, { transform: numberOr(3) });
  readonly locale = input<string>();
  readonly labels = input<Partial<ApprovalLabels>>();
  readonly rejected = output<void>();

  protected readonly titleId = createId("nexa-approval");
  protected readonly approvedPath = APPROVED_ICON_PATH;
  protected readonly shieldPath = SHIELD_ICON_PATH;
  protected readonly code = signal("");
  protected readonly status = signal<"open" | "checking" | "approved">("open");
  private readonly error = signal("");
  private readonly attempts = signal(0);
  private readonly resent = signal(false);
  private readonly expired = signal(false);
  /** Goes up with every new code, which starts the clocks again. */
  private readonly round = signal(0);
  protected readonly wait = signal(0);

  protected readonly texts = computed(() => ({ ...APPROVAL_LABELS, ...this.labels() }));
  private readonly blocked = computed(() => this.attempts() >= this.maxAttempts());
  protected readonly stopped = computed(() => this.blocked() || this.expired());
  protected readonly waiting = computed(() => this.wait() > 0 && !this.stopped());
  protected readonly problem = computed(() =>
    this.blocked() ? this.texts().blocked : this.expired() ? this.texts().expired : this.error(),
  );
  protected readonly hint = computed(() => {
    const sentTo = this.sentTo();
    return this.resent() ? this.texts().resent : sentTo ? this.texts().sentTo(sentTo) : undefined;
  });
  protected readonly className = computed(() =>
    getFinanceBoxClassName("approval", { variant: this.variant(), bordered: this.bordered() }),
  );

  constructor() {
    super();
    afterRenderEffect((onCleanup) => {
      this.round();
      onCleanup(runCountdown(Date.now() + this.resendAfter() * 1000, (left) => this.wait.set(left)));
    });
    afterRenderEffect((onCleanup) => {
      this.round();
      const seconds = this.expiresIn();
      if (!seconds) return;
      const end = () => this.expired.set(true);
      onCleanup(runCountdown(Date.now() + seconds * 1000, () => {}, end));
    });
  }

  protected async check(code: string): Promise<void> {
    if (code.length < this.codeLength() || this.status() !== "open" || this.stopped()) return;
    this.status.set("checking");
    this.error.set("");
    this.resent.set(false);
    let wrong = "";
    try {
      if ((await this.approve()(code)) === false) wrong = this.texts().wrong;
    } catch (reason) {
      wrong = getErrorText(reason, this.texts().wrong);
    }
    if (!wrong) {
      this.status.set("approved");
      return;
    }
    this.attempts.update((old) => old + 1);
    const left = this.maxAttempts() - this.attempts();
    this.error.set(left > 0 ? `${wrong} ${this.texts().left(left)}` : wrong);
    this.code.set("");
    this.status.set("open");
  }
  protected async sendAgain(): Promise<void> {
    try {
      await this.resend()?.();
    } catch (reason) {
      this.error.set(getErrorText(reason, this.texts().wrong));
      return;
    }
    this.code.set("");
    this.error.set("");
    this.attempts.set(0);
    this.expired.set(false);
    this.resent.set(true);
    this.round.update((old) => old + 1);
  }
}
