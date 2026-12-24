import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Alert: a message box that tells the user about something
 * (Chakra's and MUI's Alert, Material's banner).
 *
 * Anatomy:
 *
 *   div.nexa-alert                      root, role="alert" or "status", status and variant classes
 *     span.nexa-alert__icon             status icon (decorative)
 *     div.nexa-alert__content
 *       div.nexa-alert__title           optional, bold
 *       div.nexa-alert__description     the message
 *     div.nexa-alert__actions           optional buttons ("Undo", "Retry")
 *     button.nexa-alert__close          optional dismiss button
 *
 * Screen readers: role="alert" is an assertive live region (interrupts the
 * user), role="status" a polite one (waits for a pause). Errors and warnings
 * default to "alert", the rest to "status". Live regions only announce
 * content that *appears*, so render the alert when the event happens rather
 * than toggling `hidden` on one that was there from the start. Use
 * `role: "none"` for static alerts that are part of the page.
 */

export const ALERT_STATUSES = ["info", "success", "warning", "danger", "neutral"] as const;
export const ALERT_VARIANTS = ["subtle", "solid", "outline", "accent"] as const;
export const ALERT_ROLES = ["alert", "status", "none"] as const;

export type AlertStatus = (typeof ALERT_STATUSES)[number];
/** "accent" is a subtle box with a thick coloured bar at the start (Chakra's left-accent). */
export type AlertVariant = (typeof ALERT_VARIANTS)[number];
export type AlertRole = (typeof ALERT_ROLES)[number];

export interface AlertOptions {
  status?: AlertStatus;
  variant?: AlertVariant;
  /** Default: "alert" for danger and warning, "status" otherwise. */
  role?: AlertRole;
  /** Shows a dismiss (×) button. */
  closable?: boolean;
  /** Hides the status icon. */
  hideIcon?: boolean;
  /** A thin line around a subtle alert, for a place where its colour alone is not enough. */
  bordered?: boolean;
}

export interface ResolvedAlertOptions extends Required<Omit<AlertOptions, "role">> {
  role: AlertRole;
}

export const ALERT_DEFAULTS: Required<Omit<AlertOptions, "role">> = {
  status: "info",
  variant: "subtle",
  closable: false,
  hideIcon: false,
  bordered: false,
};

export const ALERT_CLASS = "nexa-alert";

export function getDefaultAlertRole(status: AlertStatus): "alert" | "status" {
  return status === "danger" || status === "warning" ? "alert" : "status";
}

export function resolveAlertOptions(options: AlertOptions = {}): ResolvedAlertOptions {
  const { role, ...rest } = options;
  const o = resolveOptions(ALERT_DEFAULTS, rest);
  return { ...o, role: role ?? getDefaultAlertRole(o.status) };
}

export function getAlertClassName(options: AlertOptions = {}): string {
  const o = resolveAlertOptions(options);
  return cx(
    ALERT_CLASS,
    `${ALERT_CLASS}--${o.status}`,
    `${ALERT_CLASS}--${o.variant}`,
    o.closable && `${ALERT_CLASS}--closable`,
    o.bordered && `${ALERT_CLASS}--bordered`,
  );
}

export interface AlertIds {
  title: string;
  description: string;
}

export function getAlertIds(baseId: string): AlertIds {
  return { title: `${baseId}-title`, description: `${baseId}-description` };
}

export interface AlertAttributes {
  role?: "alert" | "status";
  "data-status": AlertStatus;
}

/** Attributes for the root. No role at all for `role: "none"`. */
export function getAlertAttributes(options: AlertOptions = {}): AlertAttributes {
  const o = resolveAlertOptions(options);
  const attrs: AlertAttributes = { "data-status": o.status };
  if (o.role !== "none") attrs.role = o.role;
  return attrs;
}

/**
 * SVG path data (24×24 viewBox, drawn with a 2px stroke, no fill) for each
 * status, so both frameworks draw identical icons without an icon library.
 */
export const ALERT_ICON_PATHS: Record<AlertStatus, string> = {
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01",
  neutral: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01",
  success: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM8 12.5l2.5 2.5L16 9.5",
  warning: "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01",
  danger: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM15 9l-6 6M9 9l6 6",
};

/** Path data of the close (×) icon, same 24×24 grid. */
export const ALERT_CLOSE_ICON_PATH = "M18 6 6 18M6 6l12 12";
