import {
  createButtonClickHandler,
  cx,
  getButtonAttributes,
  getButtonClassName,
  type ButtonOptions,
} from "@nexa-ui/core";
import type { ButtonHTMLAttributes, MouseEvent, Ref } from "react";

export interface ButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type" | "disabled" | "color">, ButtonOptions {
  ref?: Ref<HTMLButtonElement>;
}

/**
 * React wrapper around the headless button in @nexa-ui/core.
 * All logic (classes, ARIA, inert clicks) comes from the core; this file only
 * maps it onto JSX. Import "@nexa-ui/tokens/nexa-ui.css" once in your app for styles.
 */
export function Button({
  variant,
  color,
  iconOnly,
  size,
  type,
  disabled,
  loading,
  fullWidth,
  className,
  onClick,
  children,
  ref,
  ...rest
}: ButtonProps) {
  const options: ButtonOptions = { variant, color, iconOnly, size, type, disabled, loading, fullWidth };
  const handleClick = createButtonClickHandler<MouseEvent<HTMLButtonElement>>(() => options, onClick);

  return (
    <button
      ref={ref}
      {...rest}
      {...getButtonAttributes(options)}
      className={cx(getButtonClassName(options), className)}
      onClick={handleClick}
    >
      {children}
    </button>
  );
}
