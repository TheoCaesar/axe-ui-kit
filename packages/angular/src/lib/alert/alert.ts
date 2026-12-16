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
} from "@axe-ui/core";

/** Replaces the default status icon: `<svg axeAlertIcon …>`. Decorative. */
@Directive({ selector: "[axeAlertIcon]" })
export class AxeAlertIcon {}

/** Buttons or links at the end of the alert: `<button axeButton axeAlertAction>Undo</button>`. */
@Directive({ selector: "[axeAlertAction]" })
export class AxeAlertAction {}

/**
 * A message about something that happened or needs attention. The projected
 * content is the message.
 *
 *   <axe-alert status="success" alertTitle="Saved">Your changes are live.</axe-alert>
 *   <axe-alert status="danger" variant="accent" closable>
 *     Upload failed. <button axeButton size="sm" axeAlertAction>Retry</button>
 *   </axe-alert>
 *
 * Live regions announce content that appears: show the alert with `@if` when
 * the event happens rather than having it in the page from the start.
 */
@Component({
  selector: "axe-alert",
  host: {
    "[class]": "className()",
    "[attr.role]": "attrs().role ?? null",
    "[attr.data-status]": "attrs()['data-status']",
    "[hidden]": "!open()",
  },
  template: `
    @if (!hideIcon()) {
      <span class="axe-alert__icon" aria-hidden="true">
        <ng-content select="[axeAlertIcon]" />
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
    <div class="axe-alert__content">
      @if (alertTitle()) {
        <div class="axe-alert__title" [id]="ids.title">{{ alertTitle() }}</div>
      }
      <div class="axe-alert__description" [id]="ids.description"><ng-content /></div>
    </div>
    <div class="axe-alert__actions"><ng-content select="[axeAlertAction]" /></div>
    @if (closable()) {
      <button type="button" class="axe-alert__close" [attr.aria-label]="closeLabel()" (click)="close()">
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
export class AxeAlert {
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
  readonly closeLabel = input("Dismiss");

  /** Visibility; the close button sets it to false. Supports `[(open)]` and `(openChange)`. */
  readonly open = model(true);

  protected readonly ids = getAlertIds(createId("axe-alert"));
  protected readonly closePath = ALERT_CLOSE_ICON_PATH;
  protected readonly customIcon = contentChild(AxeAlertIcon);

  private readonly options = computed<AlertOptions>(() => ({
    status: this.status(),
    variant: this.variant(),
    role: this.alertRole(),
    closable: this.closable(),
    hideIcon: this.hideIcon(),
  }));
  protected readonly className = computed(() => getAlertClassName(this.options()));
  protected readonly attrs = computed(() => getAlertAttributes(this.options()));
  protected readonly iconPath = computed(() => ALERT_ICON_PATHS[resolveAlertOptions(this.options()).status]);

  close(): void {
    this.open.set(false);
  }
}

/** Everything needed for alerts, for one `imports` entry. */
export const AXE_ALERT = [AxeAlert, AxeAlertIcon, AxeAlertAction] as const;
