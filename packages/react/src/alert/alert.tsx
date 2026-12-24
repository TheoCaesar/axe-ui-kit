import {
  ALERT_CLOSE_ICON_PATH,
  ALERT_ICON_PATHS,
  cx,
  getAlertAttributes,
  getAlertClassName,
  getAlertIds,
  resolveAlertOptions,
  type AlertOptions,
  type AlertStatus,
} from "@nexa-ui/core";
import { useId, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { useControllableState } from "../utils/use-controllable-state";

export interface AlertProps
  extends Omit<AlertOptions, "hideIcon">, Omit<HTMLAttributes<HTMLDivElement>, "title" | "role"> {
  title?: ReactNode;
  /** The message. */
  children?: ReactNode;
  /** A custom icon, or `false` for none. Default: the status icon. */
  icon?: ReactNode | false;
  /** Buttons or links shown at the end, e.g. "Undo". */
  action?: ReactNode;
  /** Controlled visibility. */
  open?: boolean;
  /** Starting visibility when uncontrolled. */
  defaultOpen?: boolean;
  /** Called with `false` when the close button is pressed. */
  onOpenChange?: (open: boolean) => void;
  /** Accessible name of the close button. */
  closeLabel?: string;
  ref?: Ref<HTMLDivElement>;
}

/** The default status icon. Exported for reuse, e.g. in a custom toast. */
export function AlertIcon({ status }: { status: AlertStatus }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={ALERT_ICON_PATHS[status]} />
    </svg>
  );
}

/**
 * A message about something that happened or needs attention.
 *
 *   <Alert status="success" title="Saved">Your changes are live.</Alert>
 *   <Alert status="danger" variant="accent" closable action={<Button size="sm">Retry</Button>}>
 *     Upload failed.
 *   </Alert>
 */
export function Alert({
  status,
  variant,
  role,
  closable,
  bordered,
  title,
  children,
  icon,
  action,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  closeLabel = "Dismiss",
  className,
  ref,
  ...rest
}: AlertProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const baseId = useId();
  if (!open) return null;

  const options: AlertOptions = { status, variant, role, closable, bordered, hideIcon: icon === false };
  const resolved = resolveAlertOptions(options);
  const ids = getAlertIds(baseId);

  return (
    <div
      {...rest}
      {...getAlertAttributes(options)}
      ref={ref}
      className={cx(getAlertClassName(options), className)}
    >
      {!resolved.hideIcon && (
        <span className="nexa-alert__icon" aria-hidden="true">
          {icon ?? <AlertIcon status={resolved.status} />}
        </span>
      )}
      <div className="nexa-alert__content">
        {title != null && (
          <div className="nexa-alert__title" id={ids.title}>
            {title}
          </div>
        )}
        {children != null && (
          <div className="nexa-alert__description" id={ids.description}>
            {children}
          </div>
        )}
      </div>
      {action != null && <div className="nexa-alert__actions">{action}</div>}
      {resolved.closable && (
        <button
          type="button"
          className="nexa-alert__close"
          aria-label={closeLabel}
          onClick={() => setOpen(false)}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d={ALERT_CLOSE_ICON_PATH} />
          </svg>
        </button>
      )}
    </div>
  );
}
