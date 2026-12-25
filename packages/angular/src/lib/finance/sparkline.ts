import { Component, booleanAttribute, computed, input } from "@angular/core";
import { SPARKLINE_VIEW_BOX, getSparkline, getSparklineText, type SparklineOptions } from "@nexa-ui/core";
import { optionalNumber } from "../utils/floating";

/**
 * A small line without axes, for in a table or next to a number.
 *
 *   <nexa-sparkline [data]="[4, 6, 5, 9]" label="Balance this month" />
 */
@Component({
  selector: "nexa-sparkline",
  host: { "[class]": "view().className", "[style.--nexa-sparkline-color]": "view().color" },
  template: `
    <svg [attr.viewBox]="viewBox" preserveAspectRatio="none" aria-hidden="true">
      @if (view().area) {
        <path class="nexa-sparkline__area" [attr.d]="view().area" />
      }
      @for (bar of view().bars; track $index) {
        <rect
          class="nexa-sparkline__bar"
          [class.nexa-sparkline__bar--negative]="bar.negative"
          [attr.x]="bar.x"
          [attr.y]="bar.y"
          [attr.width]="bar.width"
          [attr.height]="bar.height"
        />
      }
      @if (view().baseline) {
        <path class="nexa-sparkline__baseline" [attr.d]="view().baseline" />
      }
      @if (view().line) {
        <path class="nexa-sparkline__line" [attr.d]="view().line" />
      }
      @if (view().dot) {
        <path class="nexa-sparkline__dot" [attr.d]="view().dot" />
      }
    </svg>
    @if (text()) {
      <span class="nexa-visually-hidden">{{ text() }}</span>
    }
  `,
})
export class NexaSparkline {
  /** The values, oldest first. */
  readonly data = input.required<readonly number[]>();
  /** What it is, such as "Balance this month". Read with a summary. Without it, screen readers skip the line. */
  readonly label = input<string>();
  readonly variant = input<SparklineOptions["variant"]>();
  /** "trend" is green or red; or any CSS colour. */
  readonly color = input<SparklineOptions["color"]>();
  /** For "trend": is up good, or down? */
  readonly goodWhen = input<SparklineOptions["goodWhen"]>();
  /** A dot at the last value. */
  readonly dot = input(false, { transform: booleanAttribute });
  /** A dashed line at this value. */
  readonly baseline = input(undefined, { transform: optionalNumber });
  /** How values are read. */
  readonly format = input<(value: number) => string>();
  /** The summary, for translation. */
  readonly describe = input<(first: string, last: string, low: string, high: string) => string>();

  protected readonly viewBox = SPARKLINE_VIEW_BOX;
  protected readonly view = computed(() =>
    getSparkline(this.data(), {
      variant: this.variant(),
      color: this.color(),
      goodWhen: this.goodWhen(),
      dot: this.dot(),
      baseline: this.baseline(),
    }),
  );
  protected readonly text = computed(() => {
    const label = this.label();
    return label ? `${label}: ${getSparklineText(this.data(), this.format(), this.describe())}` : "";
  });
}
