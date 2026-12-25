import { NgTemplateOutlet } from "@angular/common";
import type { ElementRef } from "@angular/core";
import {
  Component,
  Directive,
  TemplateRef,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from "@angular/core";
import {
  NOTIFICATIONS_ALL_TAB,
  NOTIFICATIONS_BELL_ICON_PATH,
  NOTIFICATIONS_LABELS,
  NOTIFICATIONS_UNREAD_TAB,
  NOTIFICATION_ICON_PATHS,
  SORTABLE_REMOVE_ICON_PATH,
  countUnread,
  createId,
  filterNotifications,
  getNotificationTabs,
  getNotificationsClassName,
  groupNotifications,
  markAllRead,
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
import { NexaAvatar } from "../avatar/avatar";
import { NexaBadge, NexaBadgeAnchor } from "../badge/badge";
import { NexaButton } from "../button/button";
import { NexaEmptyState } from "../empty-state/empty-state";
import { NexaPopover, NexaPopoverTrigger } from "../popover/popover";
import { NexaRelativeTime } from "../relative-time/relative-time";
import { NexaSkeleton } from "../skeleton/skeleton";
import { NexaPathIcon } from "../utils/icon";
import { NexaSurface } from "../utils/surface";

/** Draws the text of one your own way: `<ng-template nexaNotificationText let-item>`. */
@Directive({ selector: "ng-template[nexaNotificationText]" })
export class NexaNotificationText {
  readonly template = inject<TemplateRef<{ $implicit: NotificationItem }>>(TemplateRef);
}

/** What `(action)` sends. */
export interface NotificationActionEvent {
  action: NotificationAction;
  item: NotificationItem;
}

/** The inputs that the panel and the button with the panel share. */
@Directive()
export abstract class NexaNotificationsBase extends NexaSurface {
  /** Everything that happened. Supports `[(items)]`. */
  readonly items = model<readonly NotificationItem[]>([]);
  readonly size = input<NotificationsPanelOptions["size"]>();
  /** Tabs next to "All" and "Unread", for a `category`. False for no tabs at all. */
  readonly tabs = input<readonly NotificationTab[] | false>([]);
  readonly groupBy = input<NotificationsGroupBy>();
  /** The title is a button that sends `(opened)`. */
  readonly pressable = input(false, { transform: booleanAttribute });
  /** Shows a × on every one. */
  readonly removable = input(true, { transform: booleanAttribute });
  /** Today as "2026-12-24". For tests and examples. */
  readonly today = input<string>();
  readonly locale = input<string>();
  readonly loading = input(false, { transform: booleanAttribute });
  /** There are older ones: adds a button that sends `(loadMore)`. */
  readonly hasMore = input(false, { transform: booleanAttribute });
  /** Heading level of the title. */
  readonly headingLevel = input<number | string>(2);
  readonly labels = input<Partial<NotificationsLabels>>();
  /** One was pressed. It is marked as read by itself. */
  readonly opened = output<NotificationItem>();
  /** A button of a notification was pressed. */
  readonly action = output<NotificationActionEvent>();
  readonly itemRemove = output<NotificationItem>();
  readonly loadMore = output<void>();

  protected readonly bellPath = NOTIFICATIONS_BELL_ICON_PATH;
  protected readonly texts = computed(() => ({ ...NOTIFICATIONS_LABELS, ...this.labels() }));
  protected readonly unread = computed(() => countUnread(this.items()));
}

/**
 * What happened while somebody was away.
 *
 *   <nexa-notifications-panel pressable [(items)]="items" (opened)="go($event)" />
 *
 * `nexaNotificationsFooter` on an element puts it below the list, `nexaNotificationsEmpty` in an empty one.
 */
@Component({
  selector: "nexa-notifications-panel",
  imports: [
    NexaAvatar,
    NexaBadge,
    NexaButton,
    NexaEmptyState,
    NexaPathIcon,
    NexaRelativeTime,
    NexaSkeleton,
    NgTemplateOutlet,
  ],
  host: {
    role: "region",
    "[class]": "className()",
    "[attr.aria-labelledby]": "id + '-title'",
    "[attr.aria-busy]": "loading() || null",
  },
  template: `
    <header class="nexa-notifications__header">
      <div
        #title
        class="nexa-notifications__title"
        role="heading"
        tabindex="-1"
        [attr.aria-level]="headingLevel()"
        [id]="id + '-title'"
      >
        {{ texts().title }}
      </div>
      @if (unread() > 0) {
        <span nexaBadge size="sm" color="primary">
          <span aria-hidden="true">{{ unread() }}</span>
          <span class="nexa-visually-hidden">{{ texts().unread(unread()) }}</span>
        </span>
      }
      @if (shownUnread() > 0) {
        <button type="button" class="nexa-notifications__all" (click)="readAll()">
          {{ texts().markAllRead }}
        </button>
      }
    </header>
    @if (allTabs(); as list) {
      <div class="nexa-notifications__tabs" role="group" [attr.aria-label]="texts().tabs">
        @for (one of list; track one.value) {
          <button
            type="button"
            class="nexa-notifications__tab"
            [attr.aria-pressed]="one.value === tab()"
            (click)="tab.set(one.value)"
          >
            {{ one.label }}
            @if (one.unread > 0 && one.value !== allTab) {
              <span class="nexa-notifications__tab-count">{{ one.unread }}</span>
            }
          </button>
        }
      </div>
    }
    <div class="nexa-notifications__body">
      @if (loading() && items().length === 0) {
        <div class="nexa-notifications__loading" role="status">
          <span class="nexa-visually-hidden">{{ texts().loading }}</span>
          @for (width of widths; track width) {
            <div class="nexa-notifications__loading-row" aria-hidden="true">
              <nexa-skeleton variant="circular" [width]="32" [height]="32" />
              <span>
                <nexa-skeleton variant="text" [width]="width" />
                <nexa-skeleton variant="text" width="30%" />
              </span>
            </div>
          }
        </div>
      } @else {
        @for (group of groups(); track group.key) {
          <section [attr.aria-labelledby]="group.label ? id + '-' + group.key : null">
            @if (group.label) {
              <div
                class="nexa-notifications__day-title"
                role="heading"
                [attr.aria-level]="+headingLevel() + 1"
                [id]="id + '-' + group.key"
              >
                {{ group.label }}
              </div>
            }
            <ul class="nexa-notifications__list" role="list">
              @for (item of group.items; track item.value) {
                <li class="nexa-notification" [attr.data-unread]="item.read ? null : ''">
                  <span class="nexa-notification__media" aria-hidden="true">
                    @if (item.person) {
                      <nexa-avatar size="sm" [name]="item.person" [src]="item.image" />
                    } @else {
                      <span
                        [class]="
                          'nexa-notification__icon' +
                          (item.color ? ' nexa-notification__icon--' + item.color : '')
                        "
                      >
                        <svg nexaPathIcon [d]="icons[item.color ?? 'neutral']" />
                      </span>
                    }
                  </span>
                  <div class="nexa-notification__main">
                    @if (item.href) {
                      <a
                        class="nexa-notification__title nexa-notification__open"
                        [href]="item.href"
                        (click)="press(item)"
                        ><ng-container [ngTemplateOutlet]="text" [ngTemplateOutletContext]="{ item }"
                      /></a>
                    } @else if (pressable()) {
                      <button
                        type="button"
                        class="nexa-notification__title nexa-notification__open"
                        (click)="press(item)"
                      >
                        <ng-container [ngTemplateOutlet]="text" [ngTemplateOutletContext]="{ item }" />
                      </button>
                    } @else {
                      <span class="nexa-notification__title"
                        ><ng-container [ngTemplateOutlet]="text" [ngTemplateOutletContext]="{ item }"
                      /></span>
                    }
                    @if (ownText() ?? textTemplate(); as own) {
                      <ng-container
                        [ngTemplateOutlet]="own.template"
                        [ngTemplateOutletContext]="{ $implicit: item }"
                      />
                    } @else if (item.description) {
                      <p class="nexa-notification__description">{{ item.description }}</p>
                    }
                    <time
                      class="nexa-notification__time"
                      [nexaRelativeTime]="item.date"
                      [now]="today() && today() + 'T12:00'"
                      [locale]="locale()"
                    ></time>
                    @if (item.actions?.length) {
                      <div class="nexa-notification__actions">
                        @for (one of item.actions; track one.value) {
                          <button
                            nexaButton
                            size="sm"
                            [variant]="one.primary ? 'primary' : 'secondary'"
                            (click)="act(one, item)"
                          >
                            {{ one.label }}
                          </button>
                        }
                      </div>
                    }
                  </div>
                  <span class="nexa-notification__tools">
                    <button
                      type="button"
                      class="nexa-notification__tool"
                      [attr.aria-label]="(item.read ? texts().markUnread : texts().markRead)(item.title)"
                      (click)="toggleRead(item)"
                    >
                      <span class="nexa-notification__dot"></span>
                    </button>
                    @if (removable()) {
                      <button
                        type="button"
                        class="nexa-notification__tool"
                        [attr.aria-label]="texts().remove(item.title)"
                        (click)="remove(item)"
                      >
                        <svg nexaPathIcon [d]="removePath" />
                      </button>
                    }
                  </span>
                </li>
              }
            </ul>
          </section>
        } @empty {
          <ng-content select="[nexaNotificationsEmpty]">
            <nexa-empty-state size="sm" [emptyTitle]="onlyUnread() ? texts().emptyUnread : texts().empty">
              <svg nexaEmptyStateIcon nexaPathIcon [d]="bellPath" />
              {{ onlyUnread() ? "" : texts().emptyText }}
            </nexa-empty-state>
          </ng-content>
        }
      }
      @if (hasMore() && groups().length > 0) {
        <button type="button" class="nexa-notifications__more" (click)="loadMore.emit()">
          {{ loading() ? texts().loading : texts().loadMore }}
        </button>
      }
    </div>
    <div class="nexa-notifications__footer"><ng-content select="[nexaNotificationsFooter]" /></div>
    <ng-template #text let-item="item">
      @if (!item.read) {
        <span class="nexa-visually-hidden">{{ texts().isNew }}&ngsp;</span>
      }
      {{ item.title }}</ng-template
    >
  `,
})
export class NexaNotificationsPanel extends NexaNotificationsBase {
  /** @internal The template that was given to the button around it. */
  readonly textTemplate = input<NexaNotificationText>();

  protected readonly id = createId("nexa-notifications");
  protected readonly icons = NOTIFICATION_ICON_PATHS;
  protected readonly removePath = SORTABLE_REMOVE_ICON_PATH;
  protected readonly allTab = NOTIFICATIONS_ALL_TAB;
  protected readonly widths = ["80%", "55%", "70%"];
  protected readonly tab = signal(NOTIFICATIONS_ALL_TAB);
  protected readonly ownText = contentChild(NexaNotificationText);
  private readonly title = viewChild.required<ElementRef<HTMLElement>>("title");

  protected readonly className = computed(() =>
    getNotificationsClassName({ variant: this.variant(), bordered: this.bordered(), size: this.size() }),
  );
  protected readonly allTabs = computed(() => {
    const own = this.tabs();
    return own === false ? null : getNotificationTabs(this.items(), own, this.texts());
  });
  protected readonly onlyUnread = computed(() => this.tab() === NOTIFICATIONS_UNREAD_TAB);
  private readonly shown = computed(() => filterNotifications(this.items(), this.tab()));
  protected readonly shownUnread = computed(() => countUnread(this.shown()));
  protected readonly groups = computed(() =>
    groupNotifications(this.shown(), {
      groupBy: this.groupBy(),
      today: this.today(),
      labels: this.texts(),
    }),
  );

  protected press(item: NotificationItem): void {
    this.setRead(item, true);
    this.opened.emit(item);
  }
  protected act(action: NotificationAction, item: NotificationItem): void {
    this.setRead(item, true);
    this.action.emit({ action, item });
  }
  protected toggleRead(item: NotificationItem): void {
    // In "Unread" the row goes away.
    if (this.onlyUnread()) this.title().nativeElement.focus();
    this.setRead(item, !item.read);
  }
  protected readAll(): void {
    this.items.set(markAllRead(this.items(), this.tab()));
    this.title().nativeElement.focus();
  }
  protected remove(item: NotificationItem): void {
    // Its button goes away.
    this.title().nativeElement.focus();
    this.items.set(this.items().filter((one) => one.value !== item.value));
    this.itemRemove.emit(item);
  }
  private setRead(item: NotificationItem, read: boolean): void {
    if (!!item.read !== read) this.items.set(setNotificationRead(this.items(), item.value, read));
  }
}

/**
 * A bell with the number of new ones, that opens the panel. For in a navbar.
 *
 *   <nexa-notifications-button [(items)]="items" />
 */
@Component({
  selector: "nexa-notifications-button",
  imports: [
    NexaBadgeAnchor,
    NexaButton,
    NexaNotificationsPanel,
    NexaPathIcon,
    NexaPopover,
    NexaPopoverTrigger,
  ],
  template: `
    <button
      nexaButton
      iconOnly
      [variant]="buttonVariant()"
      [size]="buttonSize()"
      [nexaPopoverTrigger]="panel"
      [attr.aria-label]="texts().button(unread())"
    >
      <nexa-badge-anchor color="danger" [content]="unread() || null">
        <svg nexaPathIcon width="20" height="20" [d]="bellPath" />
      </nexa-badge-anchor>
    </button>
    <nexa-popover
      #panel
      panelClass="nexa-notifications-popover"
      placement="bottom-end"
      [ariaLabel]="texts().title"
      [(open)]="open"
    >
      <nexa-notifications-panel
        variant="plain"
        [(items)]="items"
        [size]="size()"
        [tabs]="tabs()"
        [groupBy]="groupBy()"
        [pressable]="pressable()"
        [removable]="removable()"
        [today]="today()"
        [locale]="locale()"
        [loading]="loading()"
        [hasMore]="hasMore()"
        [headingLevel]="headingLevel()"
        [labels]="labels()"
        [textTemplate]="ownText()"
        (opened)="opened.emit($event)"
        (action)="action.emit($event)"
        (itemRemove)="itemRemove.emit($event)"
        (loadMore)="loadMore.emit()"
      >
        <ng-content select="[nexaNotificationsFooter]" ngProjectAs="[nexaNotificationsFooter]" />
      </nexa-notifications-panel>
    </nexa-popover>
  `,
})
export class NexaNotificationsButton extends NexaNotificationsBase {
  readonly buttonVariant = input<ButtonVariant>("ghost");
  readonly buttonSize = input<ButtonSize>();
  /** Supports `[(open)]`. */
  readonly open = model(false);
  protected readonly ownText = contentChild(NexaNotificationText);
}

/** Everything needed for notifications, for one `imports` entry. */
export const NEXA_NOTIFICATIONS = [
  NexaNotificationsPanel,
  NexaNotificationsButton,
  NexaNotificationText,
] as const;
