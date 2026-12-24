import {
  BADGE_ANCHOR_CLASS,
  cx,
  getBadgeClassName,
  getBadgeIndicator,
  type BadgeAnchorOptions,
  type BadgeOptions,
} from "@nexa-ui/core";
import type { HTMLAttributes, ReactNode, Ref } from "react";

export interface BadgeProps extends BadgeOptions, Omit<HTMLAttributes<HTMLSpanElement>, "color"> {
  ref?: Ref<HTMLSpanElement>;
}

/**
 * A small status label.
 *
 *   <Badge color="success">Paid</Badge>
 *   <Badge variant="solid" color="primary" pill>New</Badge>
 */
export function Badge({ variant, color, size, pill, bordered, className, ref, ...rest }: BadgeProps) {
  return (
    <span
      {...rest}
      ref={ref}
      className={cx(getBadgeClassName({ variant, color, size, pill, bordered }), className)}
    />
  );
}

export interface BadgeAnchorProps
  extends BadgeAnchorOptions, Omit<HTMLAttributes<HTMLSpanElement>, "color" | "content"> {
  /** The count (numbers are capped at `max`) or a short text. Ignored for `dot`. */
  content?: number | string | null;
  /**
   * What screen readers hear instead of the bare number, e.g. "4 unread messages".
   * Without it the count is read as it is shown; a dot without a label is silent.
   */
  label?: string;
  /** The thing the badge sits on: an icon button, an avatar… */
  children?: ReactNode;
  ref?: Ref<HTMLSpanElement>;
}

/**
 * Puts a count or a dot on a corner of its children.
 *
 *   <BadgeAnchor content={unread} label={`${unread} unread messages`}>
 *     <Button aria-label="Messages"><MailIcon /></Button>
 *   </BadgeAnchor>
 *   <BadgeAnchor dot color="success" overlap="circular" placement="bottom-end" label="Online">
 *     <Avatar name="Ada Lovelace" />
 *   </BadgeAnchor>
 */
export function BadgeAnchor({
  content,
  label,
  variant,
  color,
  size,
  placement,
  overlap,
  dot,
  invisible,
  max,
  showZero,
  className,
  children,
  ref,
  ...rest
}: BadgeAnchorProps) {
  const indicator = getBadgeIndicator(
    { variant, color, size, placement, overlap, dot, invisible, max, showZero },
    content,
  );
  return (
    <span {...rest} ref={ref} className={cx(BADGE_ANCHOR_CLASS, className)}>
      {children}
      {/* Hidden from screen readers when a label says it better, when it is only a dot, or when hidden. */}
      <span
        className={indicator.className}
        aria-hidden={label != null || dot || !indicator.visible ? true : undefined}
      >
        {indicator.text}
      </span>
      {label != null && indicator.visible && <span className="nexa-badge-anchor__sr">{label}</span>}
    </span>
  );
}
