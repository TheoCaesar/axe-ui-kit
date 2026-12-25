import {
  PAYEE_LABELS,
  cx,
  getPayeeOptions,
  type Payee,
  type PayeeLabels,
  type PayeeOption,
} from "@nexa-ui/core";
import { useMemo } from "react";
import { Avatar } from "../avatar/avatar";
import { Button } from "../button/button";
import { Combobox, type ComboboxProps } from "../combobox/combobox";
import { useControllableState } from "../utils/use-controllable-state";

export interface PayeePickerProps extends Omit<
  ComboboxProps<PayeeOption>,
  "options" | "multiple" | "value" | "defaultValue" | "onValueChange" | "renderOption" | "prefix"
> {
  payees: readonly Payee[];
  /** Controlled value: the id of the payee. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (id: string | null) => void;
  /** Buttons for people who were paid not long ago (`recent` in your data). */
  showRecent?: boolean;
  /** Shows a button for somebody new. */
  onAdd?: () => void;
  labels?: Partial<PayeeLabels>;
}

/**
 * Who gets the money. Search by name, number or bank.
 *
 *   <PayeePicker payees={payees} value={to} onValueChange={setTo} onAdd={openForm} />
 */
export function PayeePicker({
  payees,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  showRecent = false,
  onAdd,
  labels,
  label,
  placeholder,
  emptyText,
  className,
  fullWidth,
  disabled,
  readOnly,
  ...rest
}: PayeePickerProps) {
  const texts = { ...PAYEE_LABELS, ...labels };
  const options = useMemo(() => getPayeeOptions(payees, labels), [payees, labels]);
  const [value, setValue] = useControllableState<string | null>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const chosen = payees.find((one) => one.id === value);
  const recent = payees.filter((one) => one.recent && !one.disabled);
  const locked = disabled || readOnly;
  return (
    <div className={cx("nexa-payee-picker", fullWidth && "nexa-payee-picker--full-width", className)}>
      <Combobox<PayeeOption>
        {...(rest as object)}
        fullWidth
        disabled={disabled}
        readOnly={readOnly}
        label={label === undefined ? texts.label : label}
        placeholder={placeholder ?? texts.placeholder}
        emptyText={emptyText ?? texts.empty}
        options={options}
        value={value}
        onValueChange={setValue}
        prefix={chosen && <Avatar size="xs" name={chosen.name} src={chosen.image} aria-hidden="true" />}
        renderOption={(option) => (
          <span className="nexa-payee">
            <Avatar size="sm" name={option.payee.name} src={option.payee.image} aria-hidden="true" />
            <span className="nexa-payee__text">
              <span className="nexa-payee__name">{option.label}</span>
              <span className="nexa-payee__detail">{option.description}</span>
            </span>
          </span>
        )}
      />
      {((showRecent && recent.length > 0) || onAdd) && (
        <div className="nexa-payee-picker__quick">
          {showRecent &&
            recent.map((one) => (
              <button
                key={one.id}
                type="button"
                className="nexa-payee-picker__person"
                aria-pressed={one.id === value}
                disabled={locked}
                onClick={() => setValue(one.id)}
              >
                <Avatar size="md" name={one.name} src={one.image} aria-hidden="true" />
                <span>{one.name.split(" ")[0]}</span>
              </button>
            ))}
          {onAdd && (
            <Button size="sm" variant="ghost" disabled={locked} onClick={onAdd}>
              + {texts.add}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
