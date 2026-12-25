import {
  ACCOUNT_ICON_PATHS,
  cx,
  getAccountOptions,
  type AccountLabels,
  type AccountOption,
  type BankAccount,
} from "@nexa-ui/core";
import { useMemo } from "react";
import { Select, type SelectProps } from "../select/select";
import { PathIcon } from "../utils/icon";

export interface AccountPickerProps extends Omit<
  SelectProps<AccountOption>,
  "options" | "multiple" | "value" | "defaultValue" | "onValueChange" | "renderOption" | "renderValue"
> {
  accounts: readonly BankAccount[];
  /** Controlled value: the id of the account. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (id: string | null) => void;
  /** Accounts that have less than this can't be chosen. */
  amount?: number | null;
  locale?: string;
  labels?: Partial<AccountLabels>;
}

function AccountRow({ option }: { option: AccountOption }) {
  return (
    <span className="nexa-account-option">
      <span className="nexa-finance-icon nexa-finance-icon--sm" aria-hidden="true">
        <PathIcon d={ACCOUNT_ICON_PATHS[option.account.kind ?? "current"]} />
      </span>
      <span className="nexa-account-option__text">
        <span className="nexa-account-option__name">{option.label}</span>
        <span className="nexa-account-option__detail">{option.description}</span>
      </span>
      <span className="nexa-account-option__balance" suppressHydrationWarning>
        {option.balance}
      </span>
    </span>
  );
}

/**
 * Choose one of your accounts. Each one shows what is on it.
 *
 *   <AccountPicker label="From" accounts={accounts} value={from} onValueChange={setFrom} />
 */
export function AccountPicker({
  accounts,
  value,
  defaultValue,
  onValueChange,
  amount,
  locale,
  labels,
  className,
  placeholder = "Choose an account",
  ...rest
}: AccountPickerProps) {
  const options = useMemo(
    () => getAccountOptions(accounts, { amount, locale, labels }),
    [accounts, amount, locale, labels],
  );
  return (
    <Select<AccountOption>
      {...rest}
      className={cx("nexa-account-picker", className)}
      options={options}
      placeholder={placeholder}
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      renderOption={(option) => <AccountRow option={option} />}
      renderValue={([option]) => option && <AccountRow option={option} />}
    />
  );
}
