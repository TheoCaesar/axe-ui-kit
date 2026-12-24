import { Component, Directive, booleanAttribute, computed, contentChild, input, model } from "@angular/core";
import {
  ALERT_CLOSE_ICON_PATH,
  ALERT_ICON_PATHS,
  createId,
  getAlertAttributes,
  getAlertClassName,
  getAlertIds,
  resolveAlertOptions,
  type AlertOptions,
  type AlertRole,
  type AlertStatus,
  type AlertVariant,
} from "@nexa-ui/core";

/** Replaces the default status icon: `<svg nexaAlertIcon …>`. Decorative. */
@Directive({ selector: "[nexaAlertIcon]" })
export class NexaAlertIcon {}

/** Buttons or links at the end of the alert: `<button nexaButton nexaAlertAction>Undo</button>`. */
@Directive({ selector: "[nexaAlertAction]" })
export class NexaAlertAction {}

/**
 * A message about something that happened or needs attention. The projected
 * content is the message.
 *
 *   <nexa-alert status="success" alertTitle="Saved">Your changes are live.</nexa-alert>
 *   <nexa-alert status="danger" variant="accent" closable>
 *     Upload failed. <button nexaButton size="sm" nexaAlertAction>Retry</button>
 *   </nexa-alert>
 *
 * Live regions announce content that appears: show the alert with `@if` when
 * the event happens rather than having it in the page from the start.
 */
@Component({
  selector: "nexa-alert",
  host: {
    "[class]": "className()",
    "[attr.role]": "attrs().role ?? null",
    "[attr.data-status]": "attrs()['data-status']",
    "[hidden]": "!open()",
  },
  template: `
    @if (!hideIcon()) {
      <span class="nexa-alert__icon" aria-hidden="true">
        <ng-content select="[nexaAlertIcon]" />
        @if (!customIcon()) {
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path [attr.d]="iconPath()" />
          </svg>
        }
      </span>
    }
    <div class="nexa-alert__content">
      @if (alertTitle()) {
        <div class="nexa-alert__title" [id]="ids.title">{{ alertTitle() }}</div>
      }
      <div class="nexa-alert__description" [id]="ids.description"><ng-content /></div>
    </div>
    <div class="nexa-alert__actions"><ng-content select="[nexaAlertAction]" /></div>
    @if (closable()) {
      <button type="button" class="nexa-alert__close" [attr.aria-label]="closeLabel()" (click)="close()">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path [attr.d]="closePath" />
        </svg>
      </button>
    }
  `,
})
export class NexaAlert {
  readonly status = input<AlertStatus>();
  readonly variant = input<AlertVariant>();
  /** "alert" (assertive), "status" (polite) or "none". Default depends on the status. */
  readonly alertRole = input<AlertRole>();
  /**
   * Bold first line. (Not called "title": a static title attribute would also
   * land on the host element and show a browser tooltip.)
   */
  readonly alertTitle = input<string>();
  readonly closable = input(false, { transform: booleanAttribute });
  readonly hideIcon = input(false, { transform: booleanAttribute });
  /** A thin line around a subtle alert, for a place where its colour alone is not enough. */
  readonly bordered = input(false, { transform: booleanAttribute });
  readonly closeLabel = input("Dismiss");

  /** Visibility; the close button sets it to false. Supports `[(open)]` and `(openChange)`. */
  readonly open = model(true);

  protected readonly ids = getAlertIds(createId("nexa-alert"));
  protected readonly closePath = ALERT_CLOSE_ICON_PATH;
  protected readonly customIcon = contentChild(NexaAlertIcon);

  private readonly options = computed<AlertOptions>(() => ({
    status: this.status(),
    variant: this.variant(),
    role: this.alertRole(),
    closable: this.closable(),
    hideIcon: this.hideIcon(),
    bordered: this.bordered(),
  }));
  protected readonly className = computed(() => getAlertClassName(this.options()));
  protected readonly attrs = computed(() => getAlertAttributes(this.options()));
  protected readonly iconPath = computed(() => ALERT_ICON_PATHS[resolveAlertOptions(this.options()).status]);

  close(): void {
    this.open.set(false);
  }
}

/** Everything needed for alerts, for one `imports` entry. */
export const NEXA_ALERT = [NexaAlert, NexaAlertIcon, NexaAlertAction] as const;
