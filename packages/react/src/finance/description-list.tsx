import {
  DESCRIPTION_LIST_CLASS,
  cx,
  getDescriptionListClassName,
  type DescriptionListOptions,
} from "@nexa-ui/core";
import type { HTMLAttributes, ReactNode, Ref } from "react";

export interface DescriptionListProps extends DescriptionListOptions, HTMLAttributes<HTMLDListElement> {
  ref?: Ref<HTMLDListElement>;
}
/**
 * Names with their values, such as the details of a payment.
 *
 *   <DescriptionList>
 *     <DescriptionItem label="Reference">Rent January</DescriptionItem>
 *   </DescriptionList>
 */
export function DescriptionList({
  layout,
  columns,
  size,
  divided,
  striped,
  variant,
  bordered,
  className,
  ...rest
}: DescriptionListProps) {
  const options = { layout, columns, size, divided, striped, variant, bordered };
  return <dl {...rest} className={cx(getDescriptionListClassName(options), className)} />;
}

export interface DescriptionItemProps extends HTMLAttributes<HTMLDivElement> {
  label: ReactNode;
  /** Small text below the value. */
  hint?: ReactNode;
  /** Something behind the value, such as a CopyButton. */
  action?: ReactNode;
  /** Over all columns. */
  wide?: boolean;
  ref?: Ref<HTMLDivElement>;
}
export function DescriptionItem({
  label,
  hint,
  action,
  wide,
  className,
  children,
  ...rest
}: DescriptionItemProps) {
  return (
    <div
      {...rest}
      className={cx(
        `${DESCRIPTION_LIST_CLASS}__item`,
        wide && `${DESCRIPTION_LIST_CLASS}__item--wide`,
        className,
      )}
    >
      <dt className={`${DESCRIPTION_LIST_CLASS}__label`}>{label}</dt>
      <dd className={`${DESCRIPTION_LIST_CLASS}__value`}>
        <span className={`${DESCRIPTION_LIST_CLASS}__text`}>{children}</span>
        {action}
        {hint != null && <span className={`${DESCRIPTION_LIST_CLASS}__hint`}>{hint}</span>}
      </dd>
    </div>
  );
}
