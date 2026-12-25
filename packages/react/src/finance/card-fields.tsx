import {
  CARD_FIELDS_LABELS,
  EMPTY_CARD,
  cleanCardNumber,
  cleanExpiry,
  cx,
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
import { useState, type HTMLAttributes, type Ref } from "react";
import { Badge } from "../badge/badge";
import { Input } from "../input/input";
import { useControllableState } from "../utils/use-controllable-state";
import { FormattedInput } from "./formatted-input";

export interface CardFieldsState {
  valid: boolean;
  network: CardNetwork | null;
  errors: Partial<Record<CardField, string>>;
}
export interface CardFieldsProps
  extends CardRules, Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "children"> {
  /** Controlled value. */
  value?: CardValue;
  defaultValue?: CardValue;
  onValueChange?: (value: CardValue, state: CardFieldsState) => void;
  /** Shows all errors, such as after a press on "Pay". Before that, a field shows its own when you leave it. */
  showErrors?: boolean;
  disabled?: boolean;
  required?: boolean;
  size?: InputSize;
  variant?: InputVariant;
  labels?: Partial<CardFieldsLabels>;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Number, date and security code of a card. The browser can fill them in.
 *
 *   <CardFields onValueChange={(card, { valid }) => setReady(valid)} />
 *
 * Real card numbers may only go to a server that is allowed to have them (PCI DSS). Most apps use the fields of their
 * payment company for that, and these for the look and for tests.
 */
export function CardFields({
  value: valueProp,
  defaultValue = EMPTY_CARD,
  onValueChange,
  showName,
  networks,
  showErrors,
  disabled,
  required,
  size,
  variant,
  labels,
  className,
  ...rest
}: CardFieldsProps) {
  const texts = { ...CARD_FIELDS_LABELS, ...labels };
  const rules = { showName, networks };
  const [value, setValue] = useControllableState<CardValue>({
    value: valueProp,
    defaultValue,
    onChange: (next) => {
      const found = getCardErrors(next, rules, labels);
      onValueChange?.(next, {
        valid: Object.keys(found).length === 0,
        network: getCardNetwork(next.number),
        errors: found,
      });
    },
  });
  const [left, setLeft] = useState<Partial<Record<CardField, boolean>>>({});
  const errors = getCardErrors(value, rules, labels);
  const network = getCardNetwork(value.number);
  const field = (name: CardField) => {
    const error = (showErrors || (left[name] && value[name] !== "")) && errors[name];
    return {
      size,
      variant,
      disabled,
      required,
      fullWidth: true,
      invalid: !!error,
      errorText: error || undefined,
      label: texts[name],
      value: value[name],
      onValueChange: (next: string) => setValue({ ...value, [name]: next }),
      onBlur: () => setLeft((old) => ({ ...old, [name]: true })),
    };
  };
  return (
    <div role="group" {...rest} className={cx("nexa-card-fields", className)}>
      <FormattedInput
        {...field("number")}
        className="nexa-card-fields__number"
        clean={cleanCardNumber}
        format={formatCardNumber}
        inputMode="numeric"
        autoComplete="cc-number"
        placeholder="0000 0000 0000 0000"
        suffix={
          network && (
            <Badge size="sm" variant="subtle">
              {getCardNetworkName(network)}
            </Badge>
          )
        }
      />
      <FormattedInput
        {...field("expiry")}
        clean={cleanExpiry}
        format={formatExpiry}
        inputMode="numeric"
        autoComplete="cc-exp"
        placeholder={texts.expiryPlaceholder}
      />
      <FormattedInput
        {...field("cvc")}
        clean={(text) => text.replace(/\D/g, "").slice(0, getCvcLength(value.number))}
        format={(text) => text}
        inputMode="numeric"
        autoComplete="cc-csc"
        placeholder={"0".repeat(getCvcLength(value.number))}
      />
      {showName && <Input {...field("name")} className="nexa-card-fields__name" autoComplete="cc-name" />}
    </div>
  );
}
