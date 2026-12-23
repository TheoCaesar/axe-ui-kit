import { Component, booleanAttribute, computed, input, numberAttribute } from "@angular/core";
import {
  SKELETON_TEXT_CLASS,
  getSkeletonClassName,
  getSkeletonLineWidths,
  getSkeletonStyle,
  type SkeletonAnimation,
  type SkeletonVariant,
} from "@nexa-ui/core";

/**
 * A placeholder in the shape of content that is still loading.
 *
 *   <nexa-skeleton variant="circular" width="40" />
 *   <nexa-skeleton [lines]="3" />
 *   <nexa-skeleton [loading]="!user()"><h2>{{ user()?.name }}</h2></nexa-skeleton>
 *
 * Wrapped content keeps its place and size but stays invisible while loading
 * (the CSS uses :has(> *), so wrap text in an element). With [loading]="false"
 * the host element gets display: contents and the content shows as if unwrapped.
 */
@Component({
  selector: "nexa-skeleton",
  host: {
    "[class]": "className()",
    "[style.width]": "sizeStyle().width ?? null",
    "[style.height]": "sizeStyle().height ?? null",
    "[attr.aria-hidden]": "loading() ? 'true' : null",
  },
  template: `
    @if (showLines()) {
      @for (lineWidth of lineWidths(); track $index) {
        <span [class]="lineClassName()" [style.width]="lineWidth"></span>
      }
    } @else {
      <ng-content />
    }
  `,
})
export class NexaSkeleton {
  readonly variant = input<SkeletonVariant>();
  readonly animation = input<SkeletonAnimation>();
  /** Numbers are pixels; strings are CSS sizes ("50%", "12rem"). A bare "40" is read as pixels. */
  readonly width = input<number | string>();
  readonly height = input<number | string>();
  /** Text variant: draw a paragraph of this many lines, the last one shorter. */
  readonly lines = input(1, { transform: numberAttribute });
  /** Width of the last line when lines > 1. Default "60%". */
  readonly lastLineWidth = input<string>();
  /** While true (the default) the skeleton is shown; set it false once the data has arrived. */
  readonly loading = input(true, { transform: booleanAttribute });

  private readonly options = computed(() => ({ variant: this.variant(), animation: this.animation() }));

  protected readonly showLines = computed(
    () => this.loading() && this.lines() > 1 && (this.variant() ?? "text") === "text",
  );
  protected readonly lineWidths = computed(() => getSkeletonLineWidths(this.lines(), this.lastLineWidth()));
  protected readonly lineClassName = computed(() => getSkeletonClassName(this.options()));

  protected readonly className = computed(() => {
    if (!this.loading()) return "nexa-skeleton-loaded";
    return this.showLines() ? SKELETON_TEXT_CLASS : getSkeletonClassName(this.options());
  });

  protected readonly sizeStyle = computed(() =>
    this.loading() ? getSkeletonStyle(this.options(), pixels(this.width()), pixels(this.height())) : {},
  );
}

/** Template attributes arrive as strings: width="40" means 40px, like the React number prop. */
function pixels(value: number | string | undefined): number | string | undefined {
  return typeof value === "string" && /^\d+(\.\d+)?$/.test(value) ? Number(value) : value;
}
