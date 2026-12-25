import type { BadgeColor } from "../badge/badge";
import { addDays, getToday, toISODate, type ISODate } from "../calendar/dates";
import { cx } from "../utils/cx";
import { getSurfaceClassName, type SurfaceOptions } from "../utils/surface";

/**
 * Headless NotificationsPanel: what happened while you were away.
 *
 *   section.nexa-notifications
 *     header.nexa-notifications__header         title, how many are new, "Mark all as read"
 *     div.nexa-notifications__tabs[role=group]   All, Unread and your own
 *     div.nexa-notifications__body              scrolls
 *       section.nexa-notifications__day         "Today", with a list
 *         ul > li.nexa-notification             data-unread
 *           span.nexa-notification__media       avatar or icon
 *           div.nexa-notification__main         title (a button or link), text, time, buttons
 *           div.nexa-notification__tools        read or unread, remove
 *     footer.nexa-notifications__footer
 */

export interface NotificationAction {
  value: string;
  label: string;
  /** The most important one, such as "Accept". */
  primary?: boolean;
}

export interface NotificationItem {
  /** Unique. */
  value: string;
  title: string;
  /** A second line. */
  description?: string;
  /** ISO text with a time, such as "2026-12-24T09:30". */
  date: string;
  read?: boolean;
  /** Name of a person: shows their initials, or the picture in `image`. */
  person?: string;
  image?: string;
  /** Without a person: colour of the icon. */
  color?: BadgeColor;
  /** For the tabs, such as "mentions". */
  category?: string;
  /** Makes the title a link. */
  href?: string;
  actions?: readonly NotificationAction[];
}

export interface NotificationTab {
  value: string;
  label: string;
}

export const NOTIFICATIONS_GROUPS = ["day", "none"] as const;
export type NotificationsGroupBy = (typeof NOTIFICATIONS_GROUPS)[number];
export const NOTIFICATIONS_SIZES = ["sm", "md"] as const;
export type NotificationsSize = (typeof NOTIFICATIONS_SIZES)[number];

export interface NotificationsPanelOptions extends SurfaceOptions {
  size?: NotificationsSize;
}

export interface NotificationsLabels {
  title: string;
  /** Next to the title, for screen readers. */
  unread: (count: number) => string;
  all: string;
  onlyUnread: string;
  tabs: string;
  markAllRead: string;
  markRead: (title: string) => string;
  markUnread: (title: string) => string;
  remove: (title: string) => string;
  /** Before the title of a new one, for screen readers. */
  isNew: string;
  today: string;
  yesterday: string;
  earlier: string;
  empty: string;
  emptyText: string;
  emptyUnread: string;
  loading: string;
  loadMore: string;
  /** Name of the bell. */
  button: (count: number) => string;
}
export const NOTIFICATIONS_LABELS: NotificationsLabels = {
  title: "Notifications",
  unread: (count) => `${count} unread`,
  all: "All",
  onlyUnread: "Unread",
  tabs: "Show",
  markAllRead: "Mark all as read",
  markRead: (title) => `Mark as read: ${title}`,
  markUnread: (title) => `Mark as unread: ${title}`,
  remove: (title) => `Remove: ${title}`,
  isNew: "New:",
  today: "Today",
  yesterday: "Yesterday",
  earlier: "Earlier",
  empty: "Nothing new",
  emptyText: "You will see it here when something happens.",
  emptyUnread: "You have read everything",
  loading: "Loading notifications",
  loadMore: "Show more",
  button: (count) => (count ? `Notifications, ${count} unread` : "Notifications"),
};

export const NOTIFICATIONS_CLASS = "nexa-notifications";
export const NOTIFICATIONS_BELL_ICON_PATH =
  "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0";
export const NOTIFICATION_ICON_PATHS: Record<BadgeColor, string> = {
  neutral: NOTIFICATIONS_BELL_ICON_PATH,
  primary: NOTIFICATIONS_BELL_ICON_PATH,
  accent: NOTIFICATIONS_BELL_ICON_PATH,
  success: "M20 6 9 17l-5-5",
  warning: "M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
  danger: "M12 8v4M12 16h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z",
  info: "M12 16v-4M12 8h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z",
};
export const NOTIFICATIONS_ALL_TAB = "all";
export const NOTIFICATIONS_UNREAD_TAB = "unread";

export const getNotificationsClassName = (options: NotificationsPanelOptions = {}): string =>
  cx(getSurfaceClassName(NOTIFICATIONS_CLASS, options), `${NOTIFICATIONS_CLASS}--${options.size ?? "md"}`);

export const countUnread = (items: readonly NotificationItem[]): number =>
  items.filter((item) => !item.read).length;

/** The tabs: everything, what is new, and your own by category. With how many are new in each. */
export function getNotificationTabs(
  items: readonly NotificationItem[],
  own: readonly NotificationTab[] = [],
  labels: NotificationsLabels = NOTIFICATIONS_LABELS,
): Array<NotificationTab & { unread: number }> {
  return [
    { value: NOTIFICATIONS_ALL_TAB, label: labels.all },
    { value: NOTIFICATIONS_UNREAD_TAB, label: labels.onlyUnread },
    ...own,
  ].map((tab) => ({ ...tab, unread: countUnread(filterNotifications(items, tab.value)) }));
}

export function filterNotifications(
  items: readonly NotificationItem[],
  tab: string,
): readonly NotificationItem[] {
  if (tab === NOTIFICATIONS_ALL_TAB) return items;
  if (tab === NOTIFICATIONS_UNREAD_TAB) return items.filter((item) => !item.read);
  return items.filter((item) => item.category === tab);
}

export const setNotificationRead = (
  items: readonly NotificationItem[],
  value: string,
  read = true,
): readonly NotificationItem[] => items.map((item) => (item.value === value ? { ...item, read } : item));
/** Without a tab: all of them. With one: only those on screen. */
export function markAllRead(
  items: readonly NotificationItem[],
  tab = NOTIFICATIONS_ALL_TAB,
): readonly NotificationItem[] {
  const shown = new Set(filterNotifications(items, tab).map((item) => item.value));
  return items.map((item) => (shown.has(item.value) && !item.read ? { ...item, read: true } : item));
}

export interface NotificationGroup {
  key: string;
  /** Empty when they are not grouped. */
  label: string;
  items: NotificationItem[];
}

const toDay = (date: string): ISODate =>
  /(Z|[+-]\d{2}:?\d{2})$/.test(date) && date.includes("T") ? toISODate(new Date(date)) : date.slice(0, 10);

/** The newest first, below "Today", "Yesterday" and "Earlier". */
export function groupNotifications(
  items: readonly NotificationItem[],
  {
    groupBy = "day",
    today = getToday(),
    labels = NOTIFICATIONS_LABELS,
  }: { groupBy?: NotificationsGroupBy; today?: ISODate; labels?: NotificationsLabels } = {},
): NotificationGroup[] {
  const sorted = [...items].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  if (groupBy === "none") return sorted.length ? [{ key: "all", label: "", items: sorted }] : [];
  const groups: NotificationGroup[] = [
    { key: "today", label: labels.today, items: [] },
    { key: "yesterday", label: labels.yesterday, items: [] },
    { key: "earlier", label: labels.earlier, items: [] },
  ];
  for (const item of sorted) {
    const day = toDay(item.date);
    groups[day >= today ? 0 : day === addDays(today, -1) ? 1 : 2]!.items.push(item);
  }
  return groups.filter((group) => group.items.length > 0);
}
