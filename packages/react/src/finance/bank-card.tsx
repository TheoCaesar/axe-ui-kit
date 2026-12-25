import {
  CONTACTLESS_ICON_PATH,
  FLIP_ICON_PATH,
  FROZEN_ICON_PATH,
  VISUALLY_HIDDEN_CLASS,
  cx,
  getBankCard,
  type BankCardContent,
  type BankCardLabels,
  type BankCardOptions,
} from "@nexa-ui/core";
import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import { PathIcon } from "../utils/icon";
import { useControllableState } from "../utils/use-controllable-state";

export interface BankCardProps
  extends BankCardContent, BankCardOptions, Omit<HTMLAttributes<HTMLDivElement>, "color" | "children"> {
  /** Name of the person. */
  holder?: string;
  /** Name or logo of the bank. */
  bank?: ReactNode;
  /** Small text such as "Debit" or "Business". */
  kind?: ReactNode;
  /** The real logo of the network. Without it you see its name. */
  logo?: ReactNode;
  hideChip?: boolean;
  hideContactless?: boolean;
  /** A button on the card that turns it around. */
  flippable?: boolean;
  defaultFlipped?: boolean;
  onFlippedChange?: (flipped: boolean) => void;
  labels?: Partial<BankCardLabels>;
  ref?: Ref<HTMLDivElement>;
}

/**
 * A payment card, with a front and a back.
 *
 *   <BankCard bank="Nexa Bank" holder="Ada Lovelace" number="4242" network="visa" expiry="05/28" design="aurora" />
 */
export function BankCard({
  number,
  expiry,
  network,
  revealed,
  cvc,
  design,
  size,
  color,
  frozen,
  bordered,
  holder,
  bank,
  kind,
  logo,
  hideChip,
  hideContactless,
  flippable,
  flipped: flippedProp,
  defaultFlipped = false,
  onFlippedChange,
  labels,
  className,
  style,
  ...rest
}: BankCardProps) {
  const [flipped, setFlipped] = useControllableState({
    value: flippedProp,
    defaultValue: defaultFlipped,
    onChange: onFlippedChange,
  });
  const view = getBankCard(
    { number, expiry, network, revealed, cvc },
    { design, size, color, frozen, flipped, bordered },
    labels,
  );
  const mark = logo ?? <span className="nexa-bank-card__network">{view.networkName}</span>;
  return (
    <div
      role="group"
      aria-label={view.label}
      {...rest}
      className={cx(view.className, className)}
      style={{ ...(color ? { "--nexa-bank-card-color": color } : {}), ...style } as CSSProperties}
    >
      <div className="nexa-bank-card__inner">
        <div className="nexa-bank-card__face nexa-bank-card__front" aria-hidden={flipped || undefined}>
          <div className="nexa-bank-card__top">
            <span className="nexa-bank-card__bank">{bank}</span>
            {kind != null && <span className="nexa-bank-card__kind">{kind}</span>}
          </div>
          <div className="nexa-bank-card__middle">
            {!hideChip && <span className="nexa-bank-card__chip" />}
            {!hideContactless && (
              <span className="nexa-bank-card__contactless">
                <PathIcon d={CONTACTLESS_ICON_PATH} />
              </span>
            )}
          </div>
          <div className="nexa-bank-card__number" aria-hidden="true">
            {view.number}
          </div>
          <div className="nexa-bank-card__bottom">
            {holder && (
              <span className="nexa-bank-card__field">
                <span className={VISUALLY_HIDDEN_CLASS}>{view.labels.holder} </span>
                <span className="nexa-bank-card__holder">{holder}</span>
              </span>
            )}
            {view.expiry && (
              <span className="nexa-bank-card__field">
                <span className="nexa-bank-card__caption">{view.labels.expiry} </span>
                {view.expiry}
              </span>
            )}
            <span className="nexa-bank-card__mark">{mark}</span>
          </div>
        </div>
        <div className="nexa-bank-card__face nexa-bank-card__back" aria-hidden={!flipped || undefined}>
          <div className="nexa-bank-card__strip" />
          <div className="nexa-bank-card__signature">
            <span className="nexa-bank-card__cvc">
              <span className={VISUALLY_HIDDEN_CLASS}>{view.labels.cvc} </span>
              {view.cvc}
            </span>
          </div>
          <div className="nexa-bank-card__bottom">
            <span className="nexa-bank-card__caption">{view.labels.cvc}</span>
            <span className="nexa-bank-card__mark">{mark}</span>
          </div>
        </div>
      </div>
      {frozen && (
        <span className="nexa-bank-card__frozen" aria-hidden="true">
          <PathIcon d={FROZEN_ICON_PATH} />
          {view.labels.frozen}
        </span>
      )}
      {flippable && (
        <button
          type="button"
          className="nexa-bank-card__flip"
          aria-label={view.flipLabel}
          onClick={() => setFlipped(!flipped)}
        >
          <PathIcon d={FLIP_ICON_PATH} />
        </button>
      )}
    </div>
  );
}
