import { NgTemplateOutlet } from "@angular/common";
import {
  Component,
  Directive,
  TemplateRef,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  model,
} from "@angular/core";
import {
  CONTACTLESS_ICON_PATH,
  FLIP_ICON_PATH,
  FROZEN_ICON_PATH,
  getBankCard,
  type BankCardLabels,
  type BankCardSize,
  type BankCardStyle,
  type CardNetwork,
} from "@nexa-ui/core";
import { NexaPathIcon } from "../utils/icon";

/** The real logo of the network, for both sides: `<ng-template nexaBankCardLogo><img … /></ng-template>`. */
@Directive({ selector: "ng-template[nexaBankCardLogo]" })
export class NexaBankCardLogo {
  /** @internal */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/**
 * A payment card, with a front and a back.
 *
 *   <nexa-bank-card bank="Nexa Bank" holder="Ada Lovelace" number="4242" network="visa" expiry="05/28" design="aurora" />
 *
 * `nexaBankCardBrand` puts a logo in place of the name of the bank.
 */
@Component({
  selector: "nexa-bank-card",
  imports: [NexaPathIcon, NgTemplateOutlet],
  host: {
    role: "group",
    "[class]": "view().className",
    "[attr.aria-label]": "view().label",
    "[style.--nexa-bank-card-color]": "color() || null",
    "[style.--nexa-bank-card-secondary]": "secondaryColor() || null",
  },
  template: `
    <ng-template #mark>
      @if (logo(); as custom) {
        <ng-container [ngTemplateOutlet]="custom.template" />
      } @else {
        <span class="nexa-bank-card__network">{{ view().networkName }}</span>
      }
    </ng-template>
    <div class="nexa-bank-card__inner">
      <div class="nexa-bank-card__face nexa-bank-card__front" [attr.aria-hidden]="flipped() || null">
        <div class="nexa-bank-card__top">
          <span class="nexa-bank-card__bank"
            ><ng-content select="[nexaBankCardBrand]">{{ bank() }}</ng-content></span
          >
          @if (kind()) {
            <span class="nexa-bank-card__kind">{{ kind() }}</span>
          }
        </div>
        <div class="nexa-bank-card__middle">
          @if (!hideChip()) {
            <span class="nexa-bank-card__chip"></span>
          }
          @if (!hideContactless()) {
            <span class="nexa-bank-card__contactless"><svg nexaPathIcon [d]="contactlessPath" /></span>
          }
        </div>
        <div class="nexa-bank-card__number">
          <span aria-hidden="true">{{ view().number }}</span>
          @if (revealable() && view().canReveal) {
            <button
              type="button"
              class="nexa-bank-card__reveal"
              [attr.aria-label]="view().revealLabel"
              (click)="revealed.set(!revealed())"
            >
              <svg nexaPathIcon [d]="view().revealIconPath" />
            </button>
          }
        </div>
        <div class="nexa-bank-card__bottom">
          @if (holder()) {
            <span class="nexa-bank-card__field">
              <span class="nexa-visually-hidden">{{ view().labels.holder }} </span>
              <span class="nexa-bank-card__holder">{{ holder() }}</span>
            </span>
          }
          @if (view().expiry) {
            <span class="nexa-bank-card__field">
              <span class="nexa-bank-card__caption">{{ view().labels.expiry }}</span>
              {{ view().expiry }}
            </span>
          }
          <span class="nexa-bank-card__mark"><ng-container [ngTemplateOutlet]="mark" /></span>
        </div>
      </div>
      <div class="nexa-bank-card__face nexa-bank-card__back" [attr.aria-hidden]="!flipped() || null">
        <div class="nexa-bank-card__strip"></div>
        <div class="nexa-bank-card__signature">
          <span class="nexa-bank-card__cvc">
            <span class="nexa-visually-hidden">{{ view().labels.cvc }} </span>{{ view().cvc }}
          </span>
        </div>
        <div class="nexa-bank-card__bottom">
          <span class="nexa-bank-card__caption">{{ view().labels.cvc }}</span>
          <span class="nexa-bank-card__mark"><ng-container [ngTemplateOutlet]="mark" /></span>
        </div>
      </div>
    </div>
    @if (frozen()) {
      <span class="nexa-bank-card__frozen" aria-hidden="true">
        <svg nexaPathIcon [d]="frozenPath" />
        {{ view().labels.frozen }}
      </span>
    }
    @if (flippable()) {
      <button
        type="button"
        class="nexa-bank-card__flip"
        [attr.aria-label]="view().flipLabel"
        (click)="flipped.set(!flipped())"
      >
        <svg nexaPathIcon [d]="flipPath" />
      </button>
    }
  `,
})
export class NexaBankCard {
  /** The whole number, or only the last four digits. */
  readonly number = input.required<string>();
  /** "0528" or "05/28". */
  readonly expiry = input<string>();
  /** Default: found from the number, when that is whole. */
  readonly network = input<CardNetwork>();
  /** Shows the whole number and the security code. Supports `[(revealed)]`. */
  readonly revealed = model(false);
  /** An eye next to the number, that shows the whole number. You see it when you point at the number. */
  readonly revealable = input(false, { transform: booleanAttribute });
  readonly cvc = input<string>();
  /** Name of the person. */
  readonly holder = input<string>();
  /** Name of the bank. */
  readonly bank = input<string>();
  /** Small text such as "Debit" or "Business". */
  readonly kind = input<string>();
  /** How the card looks. */
  readonly design = input<BankCardStyle>();
  readonly size = input<BankCardSize>();
  /** Another colour for the card. The text becomes black or white by itself. */
  readonly color = input<string>();
  /** For the other parts: the end of the gradient, the glow, the waves, the stripe, the band, or a line below. */
  readonly secondaryColor = input<string>();
  /** Blocked for now: grey, with a label. */
  readonly frozen = input(false, { transform: booleanAttribute });
  readonly bordered = input(false, { transform: booleanAttribute });
  readonly hideChip = input(false, { transform: booleanAttribute });
  readonly hideContactless = input(false, { transform: booleanAttribute });
  /** A button on the card that turns it around. */
  readonly flippable = input(false, { transform: booleanAttribute });
  /** Shows the back. Supports `[(flipped)]`. */
  readonly flipped = model(false);
  readonly labels = input<Partial<BankCardLabels>>();

  protected readonly logo = contentChild(NexaBankCardLogo);
  protected readonly contactlessPath = CONTACTLESS_ICON_PATH;
  protected readonly frozenPath = FROZEN_ICON_PATH;
  protected readonly flipPath = FLIP_ICON_PATH;
  protected readonly view = computed(() =>
    getBankCard(
      {
        number: this.number(),
        expiry: this.expiry(),
        network: this.network(),
        revealed: this.revealed(),
        cvc: this.cvc(),
      },
      {
        design: this.design(),
        size: this.size(),
        color: this.color(),
        secondaryColor: this.secondaryColor(),
        frozen: this.frozen(),
        flipped: this.flipped(),
        bordered: this.bordered(),
      },
      this.labels(),
    ),
  );
}
export const NEXA_BANK_CARD = [NexaBankCard, NexaBankCardLogo] as const;
