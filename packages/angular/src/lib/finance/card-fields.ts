import { Component, booleanAttribute, computed, input, model, output, signal } from "@angular/core";
import {
  CARD_FIELDS_LABELS,
  EMPTY_CARD,
  cleanCardNumber,
  cleanExpiry,
  formatCardNumber,
  formatExpiry,
  getCardErrors,
  getCardNetwork,
  getCardNetworkName,
  getCvcLength,
  type CardField,
  type CardFieldsLabels,
  type CardNetwork,
  type CardRules,
  type CardValue,
  type InputSize,
  type InputVariant,
} from "@nexa-ui/core";
import { NexaBadge } from "../badge/badge";
import { NexaFormattedInput } from "./formatted-input";

export interface CardFieldsState {
  valid: boolean;
  network: CardNetwork | null;
  errors: Partial<Record<CardField, string>>;
}
const SHARED = `
  fullWidth
  [size]="size()"
  [variant]="variant()"
  [disabled]="disabled()"
  [required]="required()"
`;

/**
 * Number, date and security code of a card. The browser can fill them in.
 *
 *   <nexa-card-fields [(value)]="card" (checked)="ready.set($event.valid)" />
 *
 * Real card numbers may only go to a server that is allowed to have them (PCI DSS). Most apps use the fields of their
 * payment company for that, and these for the look and for tests.
 */
@Component({
  selector: "nexa-card-fields",
  imports: [NexaBadge, NexaFormattedInput],
  host: { role: "group", class: "nexa-card-fields" },
  template: `
    <nexa-formatted-input
      ${SHARED}
      class="nexa-card-fields__number"
      autocomplete="cc-number"
      inputMode="numeric"
      placeholder="0000 0000 0000 0000"
      [label]="texts().number"
      [invalid]="!!errors().number"
      [errorText]="errors().number"
      [clean]="cleanNumber"
      [format]="formatNumber"
      [value]="value().number"
      (valueChange)="change('number', $event)"
      (left)="leave('number')"
    >
      @if (networkName(); as network) {
        <span nexaBadge nexaSuffix size="sm" variant="subtle">{{ network }}</span>
      }
    </nexa-formatted-input>
    <nexa-formatted-input
      ${SHARED}
      autocomplete="cc-exp"
      inputMode="numeric"
      [placeholder]="texts().expiryPlaceholder"
      [label]="texts().expiry"
      [invalid]="!!errors().expiry"
      [errorText]="errors().expiry"
      [clean]="cleanDate"
      [format]="formatDate"
      [value]="value().expiry"
      (valueChange)="change('expiry', $event)"
      (left)="leave('expiry')"
    />
    <nexa-formatted-input
      ${SHARED}
      autocomplete="cc-csc"
      inputMode="numeric"
      [placeholder]="'0'.repeat(cvcLength())"
      [label]="texts().cvc"
      [invalid]="!!errors().cvc"
      [errorText]="errors().cvc"
      [clean]="cleanCvc()"
      [value]="value().cvc"
      (valueChange)="change('cvc', $event)"
      (left)="leave('cvc')"
    />
    @if (showName()) {
      <nexa-formatted-input
        ${SHARED}
        class="nexa-card-fields__name"
        autocomplete="cc-name"
        [label]="texts().name"
        [invalid]="!!errors().name"
        [errorText]="errors().name"
        [value]="value().name"
        (valueChange)="change('name', $event)"
        (left)="leave('name')"
      />
    }
  `,
})
export class NexaCardFields {
  /** Supports `[(value)]`. */
  readonly value = model<CardValue>(EMPTY_CARD);
  /** After every change: is it right, which network is it, and what is wrong. */
  readonly checked = output<CardFieldsState>();
  /** Also asks for the name on the card. */
  readonly showName = input(false, { transform: booleanAttribute });
  /** Cards that you take. Default: all. */
  readonly networks = input<CardRules["networks"]>();
  /** Shows all errors, such as after a press on "Pay". Before that, a field shows its own when you leave it. */
  readonly showErrors = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly size = input<InputSize>();
  readonly variant = input<InputVariant>();
  readonly labels = input<Partial<CardFieldsLabels>>();

  protected readonly cleanNumber = cleanCardNumber;
  protected readonly formatNumber = formatCardNumber;
  protected readonly cleanDate = cleanExpiry;
  protected readonly formatDate = formatExpiry;
  protected readonly texts = computed(() => ({ ...CARD_FIELDS_LABELS, ...this.labels() }));
  protected readonly cvcLength = computed(() => getCvcLength(this.value().number));
  protected readonly cleanCvc = computed(() => {
    const length = this.cvcLength();
    return (text: string) => text.replace(/\D/g, "").slice(0, length);
  });
  protected readonly networkName = computed(() => {
    const network = getCardNetwork(this.value().number);
    return network && getCardNetworkName(network);
  });
  private readonly wasLeft = signal<Partial<Record<CardField, boolean>>>({});
  protected readonly errors = computed(() => {
    const value = this.value();
    const errors = { ...this.check(value).errors };
    for (const name of Object.keys(errors) as CardField[])
      if (!this.showErrors() && !(this.wasLeft()[name] && value[name] !== "")) delete errors[name];
    return errors;
  });

  private check(value: CardValue): CardFieldsState {
    const rules = { showName: this.showName(), networks: this.networks() };
    const errors = getCardErrors(value, rules, this.labels());
    return { valid: Object.keys(errors).length === 0, network: getCardNetwork(value.number), errors };
  }
  protected change(name: CardField, next: string): void {
    const value = { ...this.value(), [name]: next };
    this.value.set(value);
    this.checked.emit(this.check(value));
  }
  protected leave(name: CardField): void {
    this.wasLeft.update((old) => ({ ...old, [name]: true }));
  }
}
