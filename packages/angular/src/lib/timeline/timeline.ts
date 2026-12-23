import { Component, Directive, booleanAttribute, computed, contentChild, inject, input } from "@angular/core";
import { NgTemplateOutlet } from "@angular/common";
import {
  getTimelineClassName,
  getTimelineItemClassName,
  resolveTimelineOptions,
  type TimelineAlign,
  type TimelineColor,
  type TimelineLine,
  type TimelineOptions,
  type TimelineOrientation,
  type TimelineSize,
  type TimelineTimePosition,
  type TimelineVariant,
} from "@nexa-ui/core";

/**
 * Events in the order they happened.
 *
 *   <ol nexaTimeline>
 *     <li nexaTimelineItem time="09:12" itemTitle="Ordered"></li>
 *     <li nexaTimelineItem time="14:30" itemTitle="On its way" loading>Arrives tomorrow.</li>
 *   </ol>
 */
@Directive({ selector: "ol[nexaTimeline]", host: { "[class]": "className()", role: "list" } })
export class NexaTimeline {
  readonly orientation = input<TimelineOrientation>();
  readonly align = input<TimelineAlign>();
  readonly variant = input<TimelineVariant>();
  readonly size = input<TimelineSize>();
  readonly timePosition = input<TimelineTimePosition>();

  private readonly options = computed<TimelineOptions>(() => ({
    orientation: this.orientation(),
    align: this.align(),
    variant: this.variant(),
    size: this.size(),
    timePosition: this.timePosition(),
  }));
  protected readonly className = computed(() => getTimelineClassName(this.options()));
  /** @internal */
  readonly opposite = computed(() => resolveTimelineOptions(this.options()).timePosition === "opposite");
}

/** An icon in the dot: `<svg nexaTimelineIcon …>`. */
@Directive({ selector: "[nexaTimelineIcon]" })
export class NexaTimelineIcon {}

/** One event. Its content is shown below the title. */
@Component({
  selector: "li[nexaTimelineItem]",
  imports: [NgTemplateOutlet],
  host: { "[class]": "className()" },
  template: `
    <ng-template #when>
      <!-- "time" is only for a time that computers can read. -->
      @if (time() && dateTime()) {
        <time class="nexa-timeline__time" [attr.datetime]="dateTime()">{{ time() }}</time>
      } @else if (time()) {
        <span class="nexa-timeline__time">{{ time() }}</span>
      }
    </ng-template>

    @if (root.opposite()) {
      <div class="nexa-timeline__opposite"><ng-container [ngTemplateOutlet]="when" /></div>
    }
    <div class="nexa-timeline__rail" aria-hidden="true">
      <span class="nexa-timeline__dot">
        @if (loading()) {
          <span class="nexa-timeline__spinner"></span>
        } @else {
          <ng-content select="[nexaTimelineIcon]" />
        }
      </span>
      <span class="nexa-timeline__line"></span>
    </div>
    <div class="nexa-timeline__content">
      @if (!root.opposite()) {
        <ng-container [ngTemplateOutlet]="when" />
      }
      @if (itemTitle()) {
        <div class="nexa-timeline__title">{{ itemTitle() }}</div>
      }
      <div class="nexa-timeline__body"><ng-content /></div>
    </div>
  `,
})
export class NexaTimelineItem {
  /** The event. (Not "title", which the browser would show as a tooltip.) */
  readonly itemTitle = input<string>();
  readonly time = input<string>();
  readonly dateTime = input<string>();
  readonly color = input<TimelineColor>();
  readonly line = input<TimelineLine>();
  readonly loading = input(false, { transform: booleanAttribute });

  protected readonly root = inject(NexaTimeline);
  private readonly icon = contentChild(NexaTimelineIcon);
  protected readonly className = computed(() =>
    getTimelineItemClassName(
      { color: this.color(), line: this.line(), loading: this.loading() },
      !!this.icon(),
    ),
  );
}

/** Everything needed for a timeline, for one `imports` entry. */
export const NEXA_TIMELINE = [NexaTimeline, NexaTimelineItem, NexaTimelineIcon] as const;
