import {
  CLOSE_ICON_PATH,
  CLOSE_LABEL,
  SITE_BANNER_CLASS,
  SITE_BANNER_LABEL,
  cx,
  getSiteBannerClassName,
  isSiteBannerDismissed,
  rememberSiteBanner,
  type SiteBannerOptions,
} from "@nexa-ui/core";
import { useState, useSyncExternalStore, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { PathIcon } from "../utils/icon";

export interface SiteBannerProps extends SiteBannerOptions, Omit<HTMLAttributes<HTMLDivElement>, "color"> {
  /** Before the text. */
  icon?: ReactNode;
  /** A button or link after the text. */
  action?: ReactNode;
  /** The browser remembers under this name that it was closed. Use a new name for new news. */
  storageKey?: string;
  onClose?: () => void;
  /** The name of the region for screen readers. */
  label?: string;
  closeLabel?: string;
  ref?: Ref<HTMLDivElement>;
}
const noSubscription = () => () => {};

/** One line of news across the top of a site. */
export function SiteBanner({
  color,
  variant,
  align,
  closable = false,
  sticky,
  bordered,
  icon,
  action,
  storageKey,
  onClose,
  label = SITE_BANNER_LABEL,
  closeLabel = CLOSE_LABEL,
  className,
  children,
  ...rest
}: SiteBannerProps) {
  const [closed, setClosed] = useState(false);
  // The server can't know it, so there it always shows.
  const dismissed = useSyncExternalStore(
    noSubscription,
    () => isSiteBannerDismissed(storageKey),
    () => false,
  );
  if (closed || dismissed) return null;
  return (
    <div
      role="region"
      aria-label={label}
      {...rest}
      className={cx(getSiteBannerClassName({ color, variant, align, closable, sticky, bordered }), className)}
    >
      <div className={`${SITE_BANNER_CLASS}__body`}>
        {icon && (
          <span className={`${SITE_BANNER_CLASS}__icon`} aria-hidden="true">
            {icon}
          </span>
        )}
        <div className={`${SITE_BANNER_CLASS}__text`}>{children}</div>
        {action && <div className={`${SITE_BANNER_CLASS}__actions`}>{action}</div>}
      </div>
      {closable && (
        <button
          type="button"
          className={`${SITE_BANNER_CLASS}__close`}
          aria-label={closeLabel}
          onClick={() => {
            rememberSiteBanner(storageKey);
            setClosed(true);
            onClose?.();
          }}
        >
          <PathIcon d={CLOSE_ICON_PATH} />
        </button>
      )}
    </div>
  );
}
