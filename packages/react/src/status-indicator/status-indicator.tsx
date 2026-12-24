import {
  STATUS_INDICATOR_CLASS,
  VISUALLY_HIDDEN_CLASS,
  cx,
  getStatusIndicatorClassName,
  getStatusIndicatorIconPath,
  type StatusIndicatorOptions,
} from "@nexa-ui/core";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { PathIcon } from "../utils/icon";

export interface StatusIndicatorProps
  extends StatusIndicatorOptions, Omit<HTMLAttributes<HTMLSpanElement>, "color"> {
  /** An icon in place of the dot. `true` takes the one that goes with the colour. */
  icon?: ReactNode;
  /** Shows only the dot or icon. The text is still there for screen readers. */
  hideLabel?: boolean;
  /** The text: "Online". Don't leave it out, because not everybody sees the colour. */
  children?: ReactNode;
  ref?: Ref<HTMLSpanElement>;
}

/** A dot or an icon with a text that tells how something is doing. */
export function StatusIndicator({
  color,
  variant,
  size,
  pulse,
  bordered,
  icon,
  hideLabel = false,
  className,
  children,
  ...rest
}: StatusIndicatorProps) {
  return (
    <span
      {...rest}
      className={cx(getStatusIndicatorClassName({ color, variant, size, pulse, bordered }), className)}
    >
      {icon ? (
        <span className={`${STATUS_INDICATOR_CLASS}__icon`} aria-hidden="true">
          {icon === true ? <PathIcon d={getStatusIndicatorIconPath(color)} /> : icon}
        </span>
      ) : (
        <span className={`${STATUS_INDICATOR_CLASS}__dot`} aria-hidden="true" />
      )}
      <span className={hideLabel ? VISUALLY_HIDDEN_CLASS : `${STATUS_INDICATOR_CLASS}__label`}>
        {children}
      </span>
    </span>
  );
}
