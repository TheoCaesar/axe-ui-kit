import { Component, computed, input, model, output, signal, viewChild } from "@angular/core";
import {
  ACCOUNT_NUMBER_LABELS,
  APPROVED_ICON_PATH,
  cleanAccountInput,
  formatAccountInput,
  getAccountNumberError,
  getIbanLength,
  type AccountNumberLabels,
  type AccountNumberRules,
} from "@nexa-ui/core";
import { optionalNumber } from "../utils/floating";
import { NexaPathIcon } from "../utils/icon";
import { INNER_FIELD, NexaWrappedField } from "./finance-base";
import { NexaFlag } from "./flag";
import { NexaFormattedInput } from "./formatted-input";

/**
 * A field for an IBAN or another account number. It finds typing mistakes before the payment is sent.
 *
 *   <nexa-account-number-input label="IBAN" [(value)]="iban" (checked)="error.set($event)" />
 *   <nexa-account-number-input label="Account number" type="account" digits="10" />
 */
@Component({
  selector: "nexa-account-number-input",
  imports: [NexaFlag, NexaFormattedInput, NexaPathIcon],
  host: { class: "nexa-account-number" },
  template: `
    <nexa-formatted-input
      ${INNER_FIELD}
      [helperText]="helperText()"
      [invalid]="isInvalid() || !!shown()"
      [errorText]="shown() ?? errorText()"
      [placeholder]="placeholder()"
      [ariaDescribedBy]="ariaDescribedBy()"
      [autocapitalize]="type() === 'iban' ? 'characters' : undefined"
      [inputMode]="type() === 'account' ? 'numeric' : undefined"
      [clean]="clean()"
      [format]="format()"
      [value]="value()"
      (valueChange)="change($event)"
      (entered)="away.set(false)"
      (left)="away.set(true)"
    >
      @if (country(); as code) {
        <nexa-flag nexaPrefix [country]="code" />
      }
      @if (value() && !error()) {
        <span nexaSuffix class="nexa-account-number__right">
          <svg nexaPathIcon [d]="rightPath" />
          <span class="nexa-visually-hidden">{{ rightText() }}</span>
        </span>
      }
    </nexa-formatted-input>
  `,
})
export class NexaAccountNumberInput extends NexaWrappedField {
  /** "iban", or "account" for any other number. */
  readonly type = input<AccountNumberRules["type"]>("iban");
  /** For "account": how many digits it has. */
  readonly digits = input<AccountNumberRules["digits"], AccountNumberRules["digits"] | string>(undefined, {
    transform: (value) => (typeof value === "string" ? optionalNumber(value) : value),
  });
  /** Countries that you can send to, such as `["NL", "BE"]`. */
  readonly countries = input<AccountNumberRules["countries"]>();
  /** Texts for what can be wrong. */
  readonly labels = input<Partial<AccountNumberLabels>>();
  /** Without spaces. Supports `[(value)]`. */
  readonly value = model("");
  /** After every change: what is wrong, or null when the number is right. */
  readonly checked = output<string | null>();

  private readonly inner = viewChild.required(NexaFormattedInput);
  protected readonly rightPath = APPROVED_ICON_PATH;
  protected readonly rules = computed<AccountNumberRules>(() => ({
    type: this.type(),
    digits: this.digits(),
    countries: this.countries(),
  }));
  protected readonly clean = computed(() => (text: string) => cleanAccountInput(text, this.rules()));
  protected readonly format = computed(() => (text: string) => formatAccountInput(text, this.rules()));
  protected readonly error = computed(() => getAccountNumberError(this.value(), this.rules(), this.labels()));
  protected readonly away = signal(true);
  /** Not while somebody is still typing: every number is too short at first. */
  protected readonly shown = computed(() => (this.away() ? this.error() : null));
  protected readonly rightText = computed(() => this.labels()?.valid ?? ACCOUNT_NUMBER_LABELS.valid);
  protected readonly country = computed(() => {
    const code = this.value().slice(0, 2);
    return this.type() === "iban" && getIbanLength(code) ? code : null;
  });

  focus(): void {
    this.inner().focus();
  }
  writeValue(value: unknown): void {
    this.value.set(this.clean()((value as string | null) ?? ""));
  }
  protected change(value: string): void {
    this.value.set(value);
    this.onChange(value);
    this.checked.emit(this.error());
  }
}
