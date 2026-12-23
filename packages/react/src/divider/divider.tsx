import { cx, getDividerAttributes, getDividerClassName, type DividerOptions } from "@nexa-ui/core";
import type { HTMLAttributes, ReactNode, Ref } from "react";

export interface DividerProps extends DividerOptions, Omit<HTMLAttributes<HTMLDivElement>, "role"> {
  /** A text or icon in the line, such as "or". */
  children?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

/**
 * A line between things.
 *
 *   <Divider />
 *   <Divider spacing="md">or</Divider>
 *   <Divider orientation="vertical" />      between things in a row
 */
export function Divider({
  orientation,
  variant,
  size,
  spacing,
  inset,
  labelPosition,
  decorative,
  children,
  className,
  ...rest
}: DividerProps) {
  const options: DividerOptions = {
    orientation,
    variant,
    size,
    spacing,
    inset,
    labelPosition,
    decorative,
  };
  const hasLabel = children != null && children !== false && children !== "";
  return (
    <div
      {...rest}
      {...getDividerAttributes(options, hasLabel)}
      className={cx(getDividerClassName(options, hasLabel), className)}
    >
      {hasLabel && <span className="nexa-divider__label">{children}</span>}
    </div>
  );
}
