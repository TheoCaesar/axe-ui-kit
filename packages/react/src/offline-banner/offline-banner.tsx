import {
  OFFLINE_BANNER_CLASS,
  OFFLINE_ICON_PATHS,
  OFFLINE_LABELS,
  createOfflineTracker,
  cx,
  getOfflineBannerClassName,
  isOnline,
  watchOnline,
  type OfflineBannerOptions,
  type OfflineLabels,
  type OfflineStatus,
} from "@nexa-ui/core";
import { useEffect, useRef, useState, useSyncExternalStore, type HTMLAttributes, type Ref } from "react";
import { PathIcon } from "../utils/icon";

/** Is there a network? For your own message, or to switch a button off. */
export function useOnline(): boolean {
  return useSyncExternalStore(watchOnline, isOnline, () => true);
}

export interface OfflineBannerProps
  extends OfflineBannerOptions, Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Tells it yourself, for example after a request failed. Default: what the browser says. */
  online?: boolean;
  /** How long "you are back online" stays, in ms. */
  restoredTime?: number;
  /** Shows a "Try again" button. */
  onRetry?: () => void;
  labels?: Partial<OfflineLabels>;
  ref?: Ref<HTMLDivElement>;
}

/** Tells when the internet is gone, and when it is back. */
export function OfflineBanner({
  online: onlineProp,
  restoredTime,
  onRetry,
  labels,
  placement,
  className,
  ...rest
}: OfflineBannerProps) {
  const browserOnline = useOnline();
  const online = onlineProp ?? browserOnline;
  const [status, setStatus] = useState<OfflineStatus>("online");
  const tracker = useRef<ReturnType<typeof createOfflineTracker>>(null);
  const texts = { ...OFFLINE_LABELS, ...labels };

  useEffect(() => {
    const own = createOfflineTracker(setStatus, restoredTime);
    tracker.current = own;
    return () => own.destroy();
  }, [restoredTime]);
  useEffect(() => tracker.current?.set(online), [online, restoredTime]);

  return (
    <div role="status" {...rest} className={cx(getOfflineBannerClassName({ placement }), className)}>
      {status !== "online" && (
        <div className={`${OFFLINE_BANNER_CLASS}__bar`} data-status={status}>
          <PathIcon d={OFFLINE_ICON_PATHS[status]} />
          <span className={`${OFFLINE_BANNER_CLASS}__text`}>{texts[status]}</span>
          {status === "offline" && onRetry && (
            <button type="button" className={`${OFFLINE_BANNER_CLASS}__retry`} onClick={onRetry}>
              {texts.retry}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
