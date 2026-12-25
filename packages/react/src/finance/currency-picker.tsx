import {
  COMMON_CURRENCIES,
  cx,
  getCurrencyOptions,
  type CurrencyGroup,
  type CurrencyGroupLabels,
  type CurrencyOption,
} from "@nexa-ui/core";
import { useMemo } from "react";
import { Combobox, type ComboboxProps } from "../combobox/combobox";
import { Select, type SelectProps } from "../select/select";
import { useControllableState } from "../utils/use-controllable-state";
import { Flag } from "./flag";

type Shared<P> = Omit<
  P,
  "options" | "multiple" | "value" | "defaultValue" | "onValueChange" | "renderOption"
>;
export interface CurrencyPickerProps extends Shared<ComboboxProps<CurrencyOption>> {
  /** ISO codes to choose from. Default: about forty that are used most. */
  currencies?: readonly string[];
  /** Controlled value, such as "EUR". */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** Such as "nl". Default: the language of the browser. */
  locale?: string;
  /** Headings in the list. Default: "continent" for more than ten currencies, and else "none". */
  groupBy?: CurrencyGroup;
  /** Other words for the headings, such as `{ europe: "Europa" }`. */
  groupLabels?: Partial<CurrencyGroupLabels>;
  /** No flags. */
  hideFlags?: boolean;
}

export function CurrencyRow({ option, hideFlags }: { option: CurrencyOption; hideFlags?: boolean }) {
  return (
    <span className="nexa-currency">
      {!hideFlags && <Flag country={option.country} />}
      <span className="nexa-currency__code">{option.value}</span>
      <span className="nexa-currency__name">{option.description}</span>
    </span>
  );
}

/**
 * Search and choose a currency, by code, name, symbol or country.
 *
 *   <CurrencyPicker label="Currency" value={currency} onValueChange={setCurrency} />
 */
export function CurrencyPicker({
  currencies = COMMON_CURRENCIES,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  locale,
  groupBy,
  groupLabels,
  hideFlags,
  className,
  ...rest
}: CurrencyPickerProps) {
  const options = useMemo(
    () => getCurrencyOptions(currencies, locale, { groupBy, labels: groupLabels }),
    [currencies, locale, groupBy, groupLabels],
  );
  const [value, setValue] = useControllableState<string | null>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const chosen = options.find((one) => one.value === value);
  return (
    <Combobox<CurrencyOption>
      {...(rest as object)}
      className={cx("nexa-currency-picker", className)}
      options={options}
      value={value}
      onValueChange={setValue}
      prefix={!hideFlags && chosen && <Flag country={chosen.country} />}
      renderOption={(option) => <CurrencyRow option={option} hideFlags={hideFlags} />}
    />
  );
}

/** The small one inside an AmountInput. Not exported. */
export function CompactCurrencyPicker({
  currencies,
  locale,
  groupBy,
  value,
  onValueChange,
  ...rest
}: Pick<SelectProps, "size" | "disabled" | "readOnly" | "aria-label"> & {
  currencies: readonly string[];
  locale?: string;
  groupBy?: CurrencyGroup;
  value: string;
  onValueChange: (value: string) => void;
}) {
  const options = useMemo(
    () => getCurrencyOptions(currencies, locale, { groupBy }),
    [currencies, locale, groupBy],
  );
  return (
    <Select<CurrencyOption>
      {...rest}
      className="nexa-amount-input__currency"
      options={options}
      value={value}
      onValueChange={(next: string | null) => next && onValueChange(next)}
      matchTriggerWidth={false}
      placement="bottom-end"
      renderValue={([option]) =>
        option && (
          <span className="nexa-currency">
            <Flag country={option.country} size="sm" />
            <span className="nexa-currency__code">{option.value}</span>
          </span>
        )
      }
      renderOption={(option) => <CurrencyRow option={option} />}
    />
  );
}
