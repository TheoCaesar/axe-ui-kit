import {
  ACCOUNT_ICON_PATHS,
  ACCOUNT_LABELS,
  AMOUNT_HIDDEN_LABEL,
  VISUALLY_HIDDEN_CLASS,
  cx,
  getFinanceBoxClassName,
  maskNumber,
  type AccountLabels,
  type BankAccount,
  type FinanceBoxOptions,
} from "@nexa-ui/core";
import type { HTMLAttributes, MouseEventHandler, ReactNode, Ref } from "react";
import { PathIcon } from "../utils/icon";
import { Amount } from "./amount";

export interface AccountCardProps
  extends FinanceBoxOptions, Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
  account: BankAccount;
  /** In place of the icon for the kind of account. */
  icon?: ReactNode;
  /** Right of the name, such as a menu. */
  action?: ReactNode;
  /** Dots in place of the money. */
  hideBalance?: boolean;
  hiddenLabel?: string;
  /** €1.2K in place of €1,200. */
  shortAmounts?: boolean;
  /** Letter of a short amount: K and M, or with `false` k and m. */
  uppercase?: boolean;
  /** Makes the whole card a button. Other buttons on it keep working. */
  onSelect?: MouseEventHandler<HTMLElement>;
  /** Makes the whole card a link. */
  href?: string;
  selected?: boolean;
  /** Such as a Sparkline. */
  chart?: ReactNode;
  locale?: string;
  labels?: Partial<AccountLabels>;
  /** Below the balance, such as buttons. */
  children?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

/** The number of an account in short, with a text for screen readers. */
export function ShortNumber({ number, ending }: { number: string; ending: AccountLabels["ending"] }) {
  const short = maskNumber(number, { short: true });
  return (
    <span className="nexa-account__number">
      <span aria-hidden="true">{short}</span>
      <span className={VISUALLY_HIDDEN_CLASS}>{ending(short.slice(3))}</span>
    </span>
  );
}

/**
 * An account with its balance.
 *
 *   <AccountCard account={{ id: "1", name: "Daily account", number: iban, balance: 1250.5, currency: "EUR" }} />
 */
export function AccountCard({
  account,
  icon,
  action,
  hideBalance,
  hiddenLabel = AMOUNT_HIDDEN_LABEL,
  shortAmounts,
  uppercase,
  onSelect,
  href,
  selected,
  chart,
  locale,
  labels,
  variant,
  bordered,
  className,
  children,
  ...rest
}: AccountCardProps) {
  const texts = { ...ACCOUNT_LABELS, ...labels };
  const { name, currency, available, number } = account;
  return (
    <div
      {...rest}
      className={cx(
        getFinanceBoxClassName("account", { variant, bordered }),
        (onSelect || href) && "nexa-account--pressable",
        selected && "nexa-account--selected",
        className,
      )}
    >
      <div className="nexa-account__header">
        <span className="nexa-finance-icon" aria-hidden="true">
          {icon ?? <PathIcon d={ACCOUNT_ICON_PATHS[account.kind ?? "current"]} />}
        </span>
        <div className="nexa-account__heading">
          {href ? (
            <a
              className="nexa-account__name nexa-account__link"
              href={href}
              onClick={onSelect}
              aria-current={selected || undefined}
            >
              {name}
            </a>
          ) : onSelect ? (
            <button
              type="button"
              className="nexa-account__name nexa-account__link"
              onClick={onSelect}
              aria-pressed={selected}
              disabled={account.disabled}
            >
              {name}
            </button>
          ) : (
            <span className="nexa-account__name">{name}</span>
          )}
          {number && <ShortNumber number={number} ending={texts.ending} />}
        </div>
        {action != null && <div className="nexa-account__action">{action}</div>}
      </div>
      <div className="nexa-account__money">
        <div>
          <Amount
            value={account.balance}
            currency={currency}
            locale={locale}
            compact={shortAmounts}
            uppercase={uppercase}
            size="lg"
            hidden={hideBalance}
            hiddenLabel={hiddenLabel}
          />
          {available !== undefined && (
            <div className="nexa-account__available">
              {texts.available}{" "}
              <Amount
                value={available}
                currency={currency}
                locale={locale}
                compact={shortAmounts}
                uppercase={uppercase}
                hidden={hideBalance}
                hiddenLabel={hiddenLabel}
              />
            </div>
          )}
        </div>
        {chart != null && <div className="nexa-account__chart">{chart}</div>}
      </div>
      {children != null && <div className="nexa-account__footer">{children}</div>}
    </div>
  );
}
