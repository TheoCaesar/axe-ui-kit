import { FLAG_VIEW_BOX, cx, getFlagClassName, getFlagShapes, type FlagOptions } from "@nexa-ui/core";
import type { HTMLAttributes, Ref } from "react";

export interface FlagProps extends FlagOptions, Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Two letters, such as "NL". "EU" is the European Union. */
  country: string;
  /** Read by screen readers. Leave it out when the country is written next to the flag. */
  label?: string;
  /** A picture of your own, for a country that isn't in the kit. */
  src?: string;
  ref?: Ref<HTMLSpanElement>;
}

/**
 * The flag of a country, in the size of a line of text.
 *
 *   <Flag country="NL" /> Netherlands
 */
export function Flag({ country, label, src, size, shape, bordered, className, ...rest }: FlagProps) {
  const shapes = src ? null : getFlagShapes(country);
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...rest}
      className={cx(getFlagClassName({ size, shape, bordered }), className)}
    >
      {src ? (
        <img src={src} alt="" />
      ) : shapes ? (
        <svg viewBox={FLAG_VIEW_BOX} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {shapes.map((one, i) => (
            <path key={i} d={one.d} fill={one.fill} />
          ))}
        </svg>
      ) : (
        <span className="nexa-flag__code">{country.toUpperCase()}</span>
      )}
    </span>
  );
}
