import {
  ALERT_CLOSE_ICON_PATH,
  attachSwipe,
  attachToaster,
  canStartToastSwipe,
  createToaster,
  getToastClassName,
  getToastRole,
  getToastSwipeDirection,
  getToasterAttributes,
  getToasterListClassName,
  groupToastsByPlacement,
  type AttachedToaster,
  type ToastData,
  type Toaster as ToasterStore,
  type ToasterOptions,
} from "@nexa-ui/core";
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AlertIcon } from "../alert/alert";
import { Spinner } from "../spinner/spinner";
import { PathIcon } from "../utils/icon";

/**
 * Shows toasts from anywhere, also outside components:
 *
 *   toast.success("Saved");
 *   toast.show({ title: "Archived", action: { label: "Undo", onClick: undo } });
 *   toast.promise(save(), { loading: "Saving…", success: "Saved", error: "Could not save" });
 *
 * Needs one <Toaster /> in the app to draw them.
 */
export const toast: ToasterStore<ReactNode> = createToaster<ReactNode>();

export interface ToasterProps extends ToasterOptions {
  /** A toaster made with `createToaster<ReactNode>()`. Default: the shared `toast`. */
  toaster?: ToasterStore<ReactNode>;
  /** Accessible name of the region. */
  label?: string;
  /** Accessible name of each × button. */
  closeLabel?: string;
}

const EMPTY: ReadonlyArray<ToastData<ReactNode>> = [];
const never = () => () => {};

/** Draws the toasts. Put it once near the root of the app; its props are the defaults for every toast. */
export function Toaster({
  toaster = toast,
  label,
  closeLabel = "Dismiss",
  placement,
  variant,
  duration,
  max,
  closable,
  showProgress,
}: ToasterProps) {
  const toasts = useSyncExternalStore(toaster.subscribe, toaster.getToasts, () => EMPTY);
  const paused = useSyncExternalStore(toaster.subscribe, toaster.isPaused, () => false);
  // False on the server and during hydration, where there is no document.body to render into.
  const inBrowser = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  const regionRef = useRef<HTMLElement>(null);
  const attached = useRef<AttachedToaster>(null);

  useLayoutEffect(() => {
    toaster.configure({ placement, variant, duration, max, closable, showProgress });
  }, [toaster, placement, variant, duration, max, closable, showProgress]);

  useEffect(() => {
    if (!inBrowser || !regionRef.current) return;
    const current = attachToaster(regionRef.current, document, toaster);
    attached.current = current;
    return () => current.destroy();
  }, [toaster, inBrowser]);
  useEffect(() => attached.current?.sync(), [toasts]);

  if (!inBrowser) return null;
  return createPortal(
    <section
      {...getToasterAttributes(label)}
      ref={regionRef}
      className="nexa-toaster"
      data-paused={paused ? "" : undefined}
    >
      {groupToastsByPlacement(toasts).map((group) => (
        <ol key={group.placement} className={getToasterListClassName(group.placement)}>
          {group.toasts.map((item) => (
            <ToastItem
              key={item.id}
              toast={item}
              closeLabel={closeLabel}
              dismiss={(reason) => {
                if (reason !== "swipe") attached.current?.keepFocus();
                toaster.dismiss(item.id, reason);
              }}
            />
          ))}
        </ol>
      ))}
    </section>,
    document.body,
  );
}

function ToastItem({
  toast: t,
  closeLabel,
  dismiss,
}: {
  toast: ToastData<ReactNode>;
  closeLabel: string;
  dismiss: (reason: "close" | "action" | "swipe") => void;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const direction = getToastSwipeDirection(
    t.placement,
    typeof document === "undefined" ? "ltr" : document.documentElement.dir,
  );
  const dismissRef = useRef(dismiss);
  useLayoutEffect(() => {
    dismissRef.current = dismiss;
  });
  useEffect(() => {
    if (!ref.current || !t.closable) return;
    return attachSwipe(ref.current, {
      getDirection: () => direction,
      canStart: canStartToastSwipe,
      onDismiss: () => dismissRef.current("swipe"),
    });
  }, [direction, t.closable]);

  const { action } = t;
  return (
    <li
      ref={ref}
      className={getToastClassName(t)}
      data-state={t.state}
      data-swipe-direction={direction}
      aria-atomic="true"
    >
      {t.icon !== false && (
        <span className="nexa-toast__icon" aria-hidden="true">
          {t.icon ??
            (t.status === "loading" ? (
              <Spinner size="sm" color="current" label={null} />
            ) : (
              <AlertIcon status={t.status} />
            ))}
        </span>
      )}
      <div className="nexa-toast__content" role={getToastRole(t.status)}>
        {t.title != null && <div className="nexa-toast__title">{t.title}</div>}
        {t.description != null && <div className="nexa-toast__description">{t.description}</div>}
      </div>
      {action && (
        <button
          type="button"
          className="nexa-toast__action"
          title={action.altText}
          onClick={() => {
            action.onClick();
            if (!action.keepOpen) dismiss("action");
          }}
        >
          {action.label}
        </button>
      )}
      {t.closable && (
        <button
          type="button"
          className="nexa-toast__close"
          aria-label={closeLabel}
          onClick={() => dismiss("close")}
        >
          <PathIcon d={ALERT_CLOSE_ICON_PATH} />
        </button>
      )}
      {t.showProgress && Number.isFinite(t.duration) && (
        <span
          key={t.revision}
          className="nexa-toast__progress"
          style={{ animationDuration: `${t.duration}ms` }}
          aria-hidden="true"
        />
      )}
    </li>
  );
}
