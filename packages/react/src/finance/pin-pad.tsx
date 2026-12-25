import {
  BACKSPACE_ICON_PATH,
  PIN_PAD_LABELS,
  VISUALLY_HIDDEN_CLASS,
  cx,
  getNextPin,
  getPinKeys,
  type InputSize,
  type PinPadLabels,
} from "@nexa-ui/core";
import { useEffect, useId, useRef, useState, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { PathIcon } from "../utils/icon";
import { useControllableState } from "../utils/use-controllable-state";

export interface PinPadProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "children"> {
  /** Controlled value. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** All digits are there. Check them, and set `error` or go on. */
  onComplete?: (value: string) => void;
  length?: number;
  /** Puts the digits in another order each time, so nobody can follow your finger. */
  shuffle?: boolean;
  size?: InputSize;
  /** What was wrong. It shakes, and the next key starts again. */
  error?: ReactNode;
  disabled?: boolean;
  loading?: boolean;
  /** Text above the dots. Default: "Enter your PIN". */
  label?: ReactNode;
  /** In the corner below, such as a button for a fingerprint. */
  extraKey?: ReactNode;
  labels?: Partial<PinPadLabels>;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Big keys for a PIN. The keyboard works too.
 *
 *   <PinPad length={4} error={error} onComplete={check} />
 */
export function PinPad({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onComplete,
  length = 4,
  shuffle = false,
  size = "md",
  error,
  disabled = false,
  loading = false,
  label,
  extraKey,
  labels,
  className,
  onKeyDown,
  ...rest
}: PinPadProps) {
  const texts = { ...PIN_PAD_LABELS, ...labels };
  const [pin, setPin] = useControllableState({ value: valueProp, defaultValue, onChange: onValueChange });
  // The server and the browser would shuffle in another way, so it happens after the first time.
  const [keys, setKeys] = useState(() => getPinKeys());
  useEffect(() => {
    const timer = setTimeout(() => setKeys(getPinKeys(shuffle)));
    return () => clearTimeout(timer);
  }, [shuffle]);
  const id = useId();
  const locked = disabled || loading;
  // Two fast presses can come before the next render.
  const latest = useRef(pin);
  useEffect(() => {
    latest.current = pin;
  }, [pin]);

  const press = (key: string): boolean => {
    if (locked) return false;
    // A wrong PIN is still there; the next digit begins a new one.
    const start = latest.current.length >= length && key !== "Backspace" ? "" : latest.current;
    const next = getNextPin(start, key, length);
    if (next === null) return false;
    latest.current = next;
    setPin(next);
    if (next.length === length) onComplete?.(next);
    return true;
  };
  const renderKey = (key: string) => (
    <button
      key={key}
      type="button"
      className="nexa-pin-pad__key"
      aria-label={texts.key(key)}
      disabled={locked}
      onClick={() => press(key)}
    >
      {key}
    </button>
  );
  const showError = error != null && error !== false && error !== "";
  return (
    <div
      role="group"
      aria-labelledby={`${id}label`}
      aria-describedby={showError ? `${id}error` : undefined}
      {...rest}
      className={cx(
        "nexa-pin-pad",
        `nexa-pin-pad--${size}`,
        showError && "nexa-pin-pad--error",
        locked && "nexa-pin-pad--disabled",
        className,
      )}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
        if (press(event.key)) event.preventDefault();
      }}
    >
      <span id={`${id}label`} className="nexa-pin-pad__label">
        {label ?? texts.title}
      </span>
      <span className="nexa-pin-pad__dots" aria-hidden="true">
        {Array.from({ length }, (_, i) => (
          <span key={i} className="nexa-pin-pad__dot" data-filled={i < pin.length || undefined} />
        ))}
      </span>
      <span className={VISUALLY_HIDDEN_CLASS} role="status">
        {texts.entered(pin.length, length)}
      </span>
      <span id={`${id}error`} className="nexa-pin-pad__error" role="alert">
        {showError ? error : null}
      </span>
      <div className="nexa-pin-pad__keys" dir="ltr">
        {keys.slice(0, 9).map(renderKey)}
        <span className="nexa-pin-pad__extra">{extraKey}</span>
        {renderKey(keys[9]!)}
        <button
          type="button"
          className="nexa-pin-pad__key nexa-pin-pad__key--plain"
          aria-label={texts.remove}
          disabled={locked || pin === ""}
          onClick={() => press("Backspace")}
        >
          <PathIcon d={BACKSPACE_ICON_PATH} />
        </button>
      </div>
    </div>
  );
}
