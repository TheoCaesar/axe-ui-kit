import { cx, getButtonGroupClassName, type ButtonGroupOptions } from "@nexa-ui/core";
import { useMemo, type HTMLAttributes, type Ref } from "react";
import { ButtonGroupContext } from "./context";

export interface ButtonGroupProps extends ButtonGroupOptions, Omit<HTMLAttributes<HTMLDivElement>, "color"> {
  ref?: Ref<HTMLDivElement>;
}

/**
 * Buttons that belong together. Name it with `aria-label`.
 *
 *   <ButtonGroup aria-label="Save" variant="secondary">
 *     <Button>Save</Button>
 *     <Button>Save as</Button>
 *   </ButtonGroup>
 */
export function ButtonGroup({
  variant,
  color,
  size,
  disabled,
  orientation,
  attached,
  fullWidth,
  className,
  children,
  ...rest
}: ButtonGroupProps) {
  const forButtons = useMemo(() => ({ variant, color, size, disabled }), [variant, color, size, disabled]);
  return (
    <div
      role="group"
      {...rest}
      className={cx(getButtonGroupClassName({ orientation, attached, fullWidth }), className)}
    >
      <ButtonGroupContext value={forButtons}>{children}</ButtonGroupContext>
    </div>
  );
}

export interface ButtonGroupTextProps extends HTMLAttributes<HTMLSpanElement> {
  ref?: Ref<HTMLSpanElement>;
}

/** A text between the buttons, such as "2 of 5". */
export function ButtonGroupText({ className, ...rest }: ButtonGroupTextProps) {
  return <span {...rest} className={cx("nexa-button-group__text", className)} />;
}
