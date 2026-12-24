import { Component, Directive, booleanAttribute, computed, contentChild, input } from "@angular/core";
import {
  getStatusIndicatorClassName,
  getStatusIndicatorIconPath,
  type StatusIndicatorColor,
  type StatusIndicatorSize,
  type StatusIndicatorVariant,
} from "@nexa-ui/core";
import { NexaPathIcon } from "../utils/icon";

/** Your own icon in place of the dot: `<svg nexaStatusIcon …>`. */
@Directive({ selector: "[nexaStatusIcon]" })
export class NexaStatusIcon {}

/**
 * A dot or an icon with a text that tells how something is doing.
 *
 *   <nexa-status-indicator color="success" pulse>Online</nexa-status-indicator>
 *
 * Don't leave out the text, because not everybody sees the colour.
 */
@Component({
  selector: "nexa-status-indicator",
  imports: [NexaPathIcon],
  host: { "[class]": "className()" },
  template: `
    @if (showIcon() || ownIcon()) {
      <span class="nexa-status__icon" aria-hidden="true">
        <ng-content select="[nexaStatusIcon]" />
        @if (!ownIcon()) {
          <svg nexaPathIcon [d]="iconPath()" />
        }
      </span>
    } @else {
      <span class="nexa-status__dot" aria-hidden="true"></span>
    }
    <span [class]="hideLabel() ? 'nexa-visually-hidden' : 'nexa-status__label'"><ng-content /></span>
  `,
})
export class NexaStatusIndicator {
  readonly color = input<StatusIndicatorColor>();
  /** "subtle" has a soft background. */
  readonly variant = input<StatusIndicatorVariant>();
  readonly size = input<StatusIndicatorSize>();
  /** Waves around the dot, for something that is going on right now. */
  readonly pulse = input(false, { transform: booleanAttribute });
  /** A thin line around "subtle", for a place where its colour alone is not enough. */
  readonly bordered = input(false, { transform: booleanAttribute });
  /** The icon that goes with the colour, in place of the dot. */
  readonly showIcon = input(false, { transform: booleanAttribute });
  /** Shows only the dot or icon. The text is still there for screen readers. */
  readonly hideLabel = input(false, { transform: booleanAttribute });

  protected readonly ownIcon = contentChild(NexaStatusIcon);
  protected readonly iconPath = computed(() => getStatusIndicatorIconPath(this.color()));
  protected readonly className = computed(() =>
    getStatusIndicatorClassName({
      color: this.color(),
      variant: this.variant(),
      size: this.size(),
      pulse: this.pulse(),
      bordered: this.bordered(),
    }),
  );
}

/** Everything in this file, for one `imports` entry. */
export const NEXA_STATUS_INDICATOR = [NexaStatusIndicator, NexaStatusIcon] as const;
