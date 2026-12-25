import { Component, booleanAttribute, computed, input } from "@angular/core";
import {
  TRAIL_COLORS,
  TRAIL_ICON_PATHS,
  TRAIL_LABELS,
  getFinanceBoxClassName,
  getSamePerson,
  getTransactionDate,
  type TrailEntry,
  type TrailLabels,
} from "@nexa-ui/core";
import { NexaAlert } from "../alert/alert";
import { NexaAvatar } from "../avatar/avatar";
import { NEXA_TIMELINE } from "../timeline/timeline";
import { NexaPathIcon } from "../utils/icon";
import { NexaFinanceBox } from "./finance-base";

/**
 * Who made something, who checked it, and who still has to.
 *
 *   <nexa-approval-trail [entries]="entries" [samePersonText]="warn" />
 *   warn = (name: string) => `${name} approved their own payment.`;
 */
@Component({
  selector: "nexa-approval-trail",
  imports: [NexaAlert, NexaAvatar, NexaPathIcon, ...NEXA_TIMELINE],
  host: { "[class]": "className()" },
  template: `
    @if (warning()) {
      <nexa-alert status="warning">{{ warning() }}</nexa-alert>
    }
    <ol nexaTimeline [attr.aria-label]="texts().title">
      @for (one of rows(); track one.id) {
        <li
          nexaTimelineItem
          [color]="one.color"
          [line]="one.action === 'waiting' ? 'dashed' : undefined"
          [time]="one.time"
          [dateTime]="one.date"
        >
          <svg nexaTimelineIcon nexaPathIcon [d]="one.iconPath" />
          <div class="nexa-timeline__title nexa-trail__who">
            @if (showAvatars()) {
              <span aria-hidden="true"><nexa-avatar size="xs" [name]="one.person" [src]="one.image" /></span>
            }
            <span
              ><span class="nexa-trail__action">{{ texts()[one.action] }}</span> {{ one.person }}</span
            >
          </div>
          @if (one.role) {
            <span class="nexa-trail__role">{{ one.role }}</span>
          }
          @if (one.note) {
            <q class="nexa-trail__note">{{ one.note }}</q>
          }
        </li>
      }
    </ol>
    <ng-content />
  `,
})
export class NexaApprovalTrail extends NexaFinanceBox {
  /** What happened, oldest first. "waiting" is somebody who still has to do something. */
  readonly entries = input.required<readonly TrailEntry[]>();
  /** Warns with this when one person made and approved the same thing. */
  readonly samePersonText = input<(name: string) => string>();
  /** Pictures or initials of the people. */
  readonly showAvatars = input(false, { transform: booleanAttribute });
  readonly locale = input<string>();
  readonly labels = input<Partial<TrailLabels>>();

  protected readonly texts = computed(() => ({ ...TRAIL_LABELS, ...this.labels() }));
  protected readonly rows = computed(() =>
    this.entries().map((one) => ({
      ...one,
      color: TRAIL_COLORS[one.action],
      iconPath: TRAIL_ICON_PATHS[one.action],
      time: one.date ? getTransactionDate(one.date, this.locale()) : undefined,
    })),
  );
  protected readonly warning = computed(() => {
    const name = getSamePerson(this.entries());
    return name ? this.samePersonText()?.(name) : undefined;
  });
  protected readonly className = computed(() =>
    getFinanceBoxClassName("trail", { variant: this.variant(), bordered: this.bordered() }),
  );
}
