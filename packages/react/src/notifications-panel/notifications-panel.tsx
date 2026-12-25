import {
  NOTIFICATIONS_ALL_TAB,
  NOTIFICATIONS_BELL_ICON_PATH,
  NOTIFICATIONS_LABELS,
  NOTIFICATIONS_UNREAD_TAB,
  NOTIFICATION_ICON_PATHS,
  SORTABLE_REMOVE_ICON_PATH,
  VISUALLY_HIDDEN_CLASS,
  countUnread,
  cx,
  filterNotifications,
  getNotificationTabs,
  getNotificationsClassName,
  groupNotifications,
  markAllRead,
  resolveOptions,
  setNotificationRead,
  type ButtonSize,
  type ButtonVariant,
  type NotificationAction,
  type NotificationItem,
  type NotificationTab,
  type NotificationsGroupBy,
  type NotificationsLabels,
  type NotificationsPanelOptions,
} from "@nexa-ui/core";
import { useId, useRef, useState, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { Avatar } from "../avatar/avatar";
import { Badge, BadgeAnchor } from "../badge/badge";
import { Button } from "../button/button";
import { EmptyState } from "../empty-state/empty-state";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover";
import { RelativeTime } from "../relative-time/relative-time";
import { Skeleton } from "../skeleton/skeleton";
import { PathIcon } from "../utils/icon";
import { useControllableState } from "../utils/use-controllable-state";

const NONE: readonly never[] = [];

export interface NotificationsPanelProps
  extends NotificationsPanelOptions, Omit<HTMLAttributes<HTMLElement>, "title" | "children"> {
  /** Everything that happened (controlled). */
  items?: readonly NotificationItem[];
  defaultItems?: readonly NotificationItem[];
  /** Something was read or removed. Gets the whole list. */
  onItemsChange?: (items: readonly NotificationItem[]) => void;
  /** One was pressed. It is marked as read by itself. */
  onOpen?: (item: NotificationItem) => void;
  /** A button of a notification was pressed. */
  onAction?: (action: NotificationAction, item: NotificationItem) => void;
  onRemove?: (item: NotificationItem) => void;
  /** Tabs next to "All" and "Unread", for a `category`. False for no tabs at all. */
  tabs?: readonly NotificationTab[] | false;
  groupBy?: NotificationsGroupBy;
  /** Shows a × on every one. Default: true. */
  removable?: boolean;
  /** Today as "2026-12-24". For tests and examples. */
  today?: string;
  locale?: string;
  loading?: boolean;
  /** Adds a button that asks for older ones. */
  onLoadMore?: () => void;
  /** Heading level of the title. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Draws the text of one your own way. */
  renderItem?: (item: NotificationItem) => ReactNode;
  /** Shown instead of the text for an empty list. */
  empty?: ReactNode;
  /** Below the list, such as a link to all of them. */
  footer?: ReactNode;
  labels?: Partial<NotificationsLabels>;
  ref?: Ref<HTMLElement>;
}

/**
 * What happened while somebody was away.
 *
 *   <NotificationsPanel items={items} onItemsChange={setItems} onOpen={(item) => navigate(item.value)} />
 */
export function NotificationsPanel({
  items: itemsProp,
  defaultItems = NONE,
  onItemsChange,
  onOpen,
  onAction,
  onRemove,
  tabs = NONE,
  groupBy,
  removable = true,
  today,
  locale,
  loading = false,
  onLoadMore,
  headingLevel = 2,
  renderItem,
  empty,
  footer,
  labels,
  variant,
  bordered,
  size,
  className,
  ...rest
}: NotificationsPanelProps) {
  const texts = resolveOptions(NOTIFICATIONS_LABELS, labels);
  const id = useId();
  const [items, setItems] = useControllableState({
    value: itemsProp,
    defaultValue: defaultItems,
    onChange: onItemsChange,
  });
  const [tab, setTab] = useState(NOTIFICATIONS_ALL_TAB);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const unread = countUnread(items);
  const shown = filterNotifications(items, tab);
  const groups = groupNotifications(shown, { groupBy, today, labels: texts });
  const Heading = `h${headingLevel}` as "h2";
  const DayHeading = `h${Math.min(6, headingLevel + 1)}` as "h3";

  const setRead = (item: NotificationItem, read: boolean) =>
    setItems(setNotificationRead(items, item.value, read));
  const open = (item: NotificationItem) => {
    if (!item.read) setRead(item, true);
    onOpen?.(item);
  };
  const remove = (item: NotificationItem) => {
    setItems(items.filter((one) => one.value !== item.value));
    onRemove?.(item);
    // Its button is gone.
    titleRef.current?.focus();
  };

  return (
    <section
      aria-labelledby={`${id}-title`}
      aria-busy={loading || undefined}
      {...rest}
      className={cx(getNotificationsClassName({ variant, bordered, size }), className)}
    >
      <header className="nexa-notifications__header">
        <Heading className="nexa-notifications__title" id={`${id}-title`} tabIndex={-1} ref={titleRef}>
          {texts.title}
        </Heading>
        {unread > 0 && (
          <Badge size="sm" color="primary">
            <span aria-hidden="true">{unread}</span>
            <span className={VISUALLY_HIDDEN_CLASS}>{texts.unread(unread)}</span>
          </Badge>
        )}
        {countUnread(shown) > 0 && (
          <button
            type="button"
            className="nexa-notifications__all"
            onClick={() => {
              setItems(markAllRead(items, tab));
              titleRef.current?.focus();
            }}
          >
            {texts.markAllRead}
          </button>
        )}
      </header>
      {tabs !== false && (
        <div className="nexa-notifications__tabs" role="group" aria-label={texts.tabs}>
          {getNotificationTabs(items, tabs, texts).map((one) => (
            <button
              key={one.value}
              type="button"
              className="nexa-notifications__tab"
              aria-pressed={one.value === tab}
              onClick={() => setTab(one.value)}
            >
              {one.label}
              {one.unread > 0 && one.value !== NOTIFICATIONS_ALL_TAB && (
                <span className="nexa-notifications__tab-count">{one.unread}</span>
              )}
            </button>
          ))}
        </div>
      )}
      <div className="nexa-notifications__body">
        {loading && items.length === 0 ? (
          <div className="nexa-notifications__loading" role="status">
            <span className={VISUALLY_HIDDEN_CLASS}>{texts.loading}</span>
            {[80, 55, 70].map((width) => (
              <div key={width} className="nexa-notifications__loading-row" aria-hidden="true">
                <Skeleton variant="circular" width={32} height={32} />
                <span>
                  <Skeleton variant="text" width={`${width}%`} />
                  <Skeleton variant="text" width="30%" />
                </span>
              </div>
            ))}
          </div>
        ) : groups.length === 0 ? (
          (empty ?? (
            <EmptyState
              size="sm"
              icon={<PathIcon d={NOTIFICATIONS_BELL_ICON_PATH} />}
              title={tab === NOTIFICATIONS_UNREAD_TAB ? texts.emptyUnread : texts.empty}
            >
              {tab === NOTIFICATIONS_UNREAD_TAB ? null : texts.emptyText}
            </EmptyState>
          ))
        ) : (
          groups.map((group) => (
            <section key={group.key} aria-labelledby={group.label ? `${id}-${group.key}` : undefined}>
              {group.label && (
                <DayHeading className="nexa-notifications__day-title" id={`${id}-${group.key}`}>
                  {group.label}
                </DayHeading>
              )}
              <ul className="nexa-notifications__list" role="list">
                {group.items.map((item) => (
                  <li key={item.value} className="nexa-notification" data-unread={item.read ? undefined : ""}>
                    <span className="nexa-notification__media" aria-hidden="true">
                      {item.person ? (
                        <Avatar size="sm" name={item.person} src={item.image} />
                      ) : (
                        <span
                          className={cx(
                            "nexa-notification__icon",
                            item.color && `nexa-notification__icon--${item.color}`,
                          )}
                        >
                          <PathIcon d={NOTIFICATION_ICON_PATHS[item.color ?? "neutral"]} />
                        </span>
                      )}
                    </span>
                    <div className="nexa-notification__main">
                      <Title item={item} isNew={texts.isNew} pressable={!!onOpen} onOpen={() => open(item)} />
                      {renderItem
                        ? renderItem(item)
                        : item.description && (
                            <p className="nexa-notification__description">{item.description}</p>
                          )}
                      <RelativeTime
                        now={today && `${today}T12:00`}
                        className="nexa-notification__time"
                        value={item.date}
                        locale={locale}
                      />
                      {item.actions && item.actions.length > 0 && (
                        <div className="nexa-notification__actions">
                          {item.actions.map((action) => (
                            <Button
                              key={action.value}
                              size="sm"
                              variant={action.primary ? "primary" : "secondary"}
                              onClick={() => {
                                if (!item.read) setRead(item, true);
                                onAction?.(action, item);
                              }}
                            >
                              {action.label}
                            </Button>
                          ))}
                        </div>
                      )}
                    </div>
                    <span className="nexa-notification__tools">
                      <button
                        type="button"
                        className="nexa-notification__tool"
                        aria-label={(item.read ? texts.markUnread : texts.markRead)(item.title)}
                        onClick={() => {
                          // In "Unread" the row goes away.
                          if (tab === NOTIFICATIONS_UNREAD_TAB) titleRef.current?.focus();
                          setRead(item, !item.read);
                        }}
                      >
                        <span className="nexa-notification__dot" />
                      </button>
                      {removable && (
                        <button
                          type="button"
                          className="nexa-notification__tool"
                          aria-label={texts.remove(item.title)}
                          onClick={() => remove(item)}
                        >
                          <PathIcon d={SORTABLE_REMOVE_ICON_PATH} />
                        </button>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
        {onLoadMore && groups.length > 0 && (
          <button type="button" className="nexa-notifications__more" onClick={onLoadMore}>
            {loading ? texts.loading : texts.loadMore}
          </button>
        )}
      </div>
      {footer != null && <div className="nexa-notifications__footer">{footer}</div>}
    </section>
  );
}

function Title({
  item,
  isNew,
  pressable,
  onOpen,
}: {
  item: NotificationItem;
  isNew: string;
  pressable: boolean;
  onOpen: () => void;
}) {
  const content = (
    <>
      {!item.read && <span className={VISUALLY_HIDDEN_CLASS}>{isNew}</span>} {item.title}
    </>
  );
  const className = "nexa-notification__title nexa-notification__open";
  if (item.href)
    return (
      <a className={className} href={item.href} onClick={onOpen}>
        {content}
      </a>
    );
  return pressable ? (
    <button type="button" className={className} onClick={onOpen}>
      {content}
    </button>
  ) : (
    <span className="nexa-notification__title">{content}</span>
  );
}

export interface NotificationsButtonProps extends Omit<NotificationsPanelProps, "variant" | "bordered"> {
  buttonVariant?: ButtonVariant;
  buttonSize?: ButtonSize;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * A bell with the number of new ones, that opens the panel. For in a Navbar.
 *
 *   <NotificationsButton items={items} onItemsChange={setItems} />
 */
export function NotificationsButton({
  buttonVariant = "ghost",
  buttonSize = "md",
  open,
  defaultOpen,
  onOpenChange,
  items: itemsProp,
  defaultItems = NONE,
  onItemsChange,
  labels,
  ...panel
}: NotificationsButtonProps) {
  const texts = resolveOptions(NOTIFICATIONS_LABELS, labels);
  // Kept here, or the list would start again every time it opens.
  const [items, setItems] = useControllableState({
    value: itemsProp,
    defaultValue: defaultItems,
    onChange: onItemsChange,
  });
  const unread = countUnread(items);
  return (
    <Popover open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button iconOnly variant={buttonVariant} size={buttonSize} aria-label={texts.button(unread)}>
          <BadgeAnchor content={unread || null} max={99} color="danger">
            <span style={{ display: "inline-flex", width: "1.25rem", height: "1.25rem" }}>
              <PathIcon d={NOTIFICATIONS_BELL_ICON_PATH} />
            </span>
          </BadgeAnchor>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="nexa-notifications-popover" placement="bottom-end" aria-label={texts.title}>
        <NotificationsPanel
          {...panel}
          labels={labels}
          variant="plain"
          items={items}
          onItemsChange={setItems}
        />
      </PopoverContent>
    </Popover>
  );
}
