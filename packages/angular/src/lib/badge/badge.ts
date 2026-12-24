import { Component, Directive, booleanAttribute, computed, input, numberAttribute } from "@angular/core";
import {
  BADGE_ANCHOR_CLASS,
  getBadgeClassName,
  getBadgeIndicator,
  type BadgeColor,
  type BadgeOverlap,
  type BadgePlacement,
  type BadgeSize,
  type BadgeVariant,
} from "@nexa-ui/core";

/**
 * A small status label on any element.
 *
 *   <span nexaBadge color="success">Paid</span>
 *   <span nexaBadge variant="solid" color="primary" pill>New</span>
 */
@Directive({
  selector: "[nexaBadge]",
  host: { "[class]": "className()" },
})
export class NexaBadge {
  readonly variant = input<BadgeVariant>();
  readonly color = input<BadgeColor>();
  readonly size = input<BadgeSize>();
  readonly pill = input(false, { transform: booleanAttribute });
  /** A thin line around a subtle badge, for a place where its colour alone is not enough. */
  readonly bordered = input(false, { transform: booleanAttribute });

  protected readonly className = computed(() =>
    getBadgeClassName({
      variant: this.variant(),
      color: this.color(),
      size: this.size(),
      pill: this.pill(),
      bordered: this.bordered(),
    }),
  );
}

/**
 * Puts a count or a dot on a corner of its content.
 *
 *   <nexa-badge-anchor [content]="unread" [label]="unread + ' unread messages'">
 *     <button nexaButton variant="ghost" aria-label="Messages">…</button>
 *   </nexa-badge-anchor>
 *   <nexa-badge-anchor dot color="success" overlap="circular" placement="bottom-end" label="Online">…</nexa-badge-anchor>
 *
 * `label` is what screen readers hear instead of the bare number. Without it
 * the count is read as shown; a dot without a label is silent.
 */
@Component({
  selector: "nexa-badge-anchor",
  host: { class: BADGE_ANCHOR_CLASS },
  template: `
    <ng-content />
    <span [class]="indicator().className" [attr.aria-hidden]="indicatorHidden() ? 'true' : null">{{
      indicator().text
    }}</span>
    @if (label() && indicator().visible) {
      <span class="nexa-badge-anchor__sr">{{ label() }}</span>
    }
  `,
})
export class NexaBadgeAnchor {
  /** The count (numbers are capped at `max`) or a short text. Ignored for `dot`. */
  readonly content = input<number | string | null>();
  readonly label = input<string>();
  readonly variant = input<BadgeVariant>();
  readonly color = input<BadgeColor>();
  readonly size = input<BadgeSize>();
  readonly placement = input<BadgePlacement>();
  readonly overlap = input<BadgeOverlap>();
  readonly dot = input(false, { transform: booleanAttribute });
  readonly invisible = input(false, { transform: booleanAttribute });
  readonly max = input(99, { transform: numberAttribute });
  readonly showZero = input(false, { transform: booleanAttribute });

  protected readonly indicator = computed(() =>
    getBadgeIndicator(
      {
        variant: this.variant(),
        color: this.color(),
        size: this.size(),
        placement: this.placement(),
        overlap: this.overlap(),
        dot: this.dot(),
        invisible: this.invisible(),
        max: this.max(),
        showZero: this.showZero(),
      },
      this.content(),
    ),
  );
  protected readonly indicatorHidden = computed(
    () => !!this.label() || this.dot() || !this.indicator().visible,
  );
}
