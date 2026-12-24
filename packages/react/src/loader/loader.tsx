import {
  LOADER_CLASS,
  LOADER_LABEL,
  LOADER_SHAPES,
  VISUALLY_HIDDEN_CLASS,
  cx,
  getLoaderAttributes,
  getLoaderClassName,
  type LoaderOptions,
} from "@nexa-ui/core";
import type { HTMLAttributes, Ref } from "react";

export interface LoaderProps
  extends LoaderOptions, Omit<HTMLAttributes<HTMLSpanElement>, "color" | "children"> {
  /** What is going on. An empty text makes it decoration, for next to a text that says it already. */
  label?: string;
  /** Shows the label too, not only to screen readers. */
  showLabel?: boolean;
  ref?: Ref<HTMLSpanElement>;
}

/** Dots, a pulse or bars that move while something loads. */
export function Loader({
  variant = "dots",
  size,
  color,
  label = LOADER_LABEL,
  showLabel = false,
  className,
  ...rest
}: LoaderProps) {
  return (
    <span
      {...getLoaderAttributes(label)}
      {...rest}
      className={cx(getLoaderClassName({ variant, size, color }), className)}
    >
      <span className={`${LOADER_CLASS}__shapes`} aria-hidden="true">
        {Array.from({ length: LOADER_SHAPES[variant] }, (_, i) => (
          <span key={i} />
        ))}
      </span>
      {label && <span className={showLabel ? `${LOADER_CLASS}__label` : VISUALLY_HIDDEN_CLASS}>{label}</span>}
    </span>
  );
}
