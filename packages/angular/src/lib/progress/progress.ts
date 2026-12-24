import { NgTemplateOutlet } from "@angular/common";
import { Component, Directive, booleanAttribute, computed, input, numberAttribute } from "@angular/core";
import {
  CIRCULAR_PROGRESS_THICKNESS,
  createId,
  formatProgressPercent,
  getCircularProgressClassName,
  getCircularProgressDashOffset,
  getCircularProgressGeometry,
  getLinearProgressTransform,
  getProgressAttributes,
  getProgressClassName,
  getProgressPercent,
  isProgressIndeterminate,
  resolveProgressOptions,
  type CircularProgressShape,
  type ProgressColor,
  type ProgressOptions,
  type ProgressSize,
  type ProgressValuePosition,
} from "@nexa-ui/core";

const optionalNumber = (v: unknown) => (v == null || v === "" ? null : numberAttribute(v));

/**
 * Inputs and value logic shared by the linear and the circular progress.
 * `@Directive()` without a selector makes Angular read the inputs of a base class.
 */
@Directive()
abstract class ProgressBase {
  /** Current value; null (the default) means indeterminate. */
  readonly value = input<number | null, unknown>(null, { transform: optionalNumber });
  readonly min = input(0, { transform: numberAttribute });
  readonly max = input(100, { transform: numberAttribute });
  readonly size = input<ProgressSize>();
  readonly color = input<ProgressColor>();
  /** Shows the value ("40%"). */
  readonly showValue = input(false, { transform: booleanAttribute });
  /** Turns the percentage into display and spoken text, e.g. `(p, v) => v + ' of 12 files'`. */
  readonly formatValue = input<(percent: number, value: number) => string>();

  protected abstract readonly options: () => ProgressOptions;
  protected readonly resolved = computed(() => resolveProgressOptions(this.options()));
  protected readonly indeterminate = computed(() => isProgressIndeterminate(this.resolved().value));
  protected readonly percent = computed(() => {
    const o = this.resolved();
    return getProgressPercent(o.value, o.min, o.max);
  });
  protected readonly valueText = computed(() => {
    if (this.indeterminate()) return null;
    const format = this.formatValue();
    return format
      ? format(this.percent(), this.resolved().value as number)
      : formatProgressPercent(this.percent());
  });
}

/**
 * A horizontal bar. Leave out `value` for "working on it, no idea how long".
 *
 *   <nexa-progress label="Uploading" [value]="40" showValue />
 *   <nexa-progress ariaLabel="Loading" />
 */
@Component({
  selector: "nexa-progress",
  imports: [NgTemplateOutlet],
  host: { "[class]": "className()" },
  template: `
    <ng-template #valueTemplate>
      <span class="nexa-progress__value" aria-hidden="true" [style.--_at]="at()">{{ valueText() }}</span>
    </ng-template>
    @if (label() || shownAt() === "top") {
      <div class="nexa-progress__header">
        @if (label()) {
          <span class="nexa-progress__label" [id]="labelId">{{ label() }}</span>
        }
        @if (shownAt() === "top") {
          <ng-container [ngTemplateOutlet]="valueTemplate" />
        }
      </div>
    }
    @if (shownAt() === "floating-top") {
      <ng-container [ngTemplateOutlet]="valueTemplate" />
    }
    <div
      class="nexa-progress__track"
      [attr.role]="attrs().role"
      [attr.aria-valuemin]="attrs()['aria-valuemin']"
      [attr.aria-valuemax]="attrs()['aria-valuemax']"
      [attr.aria-valuenow]="attrs()['aria-valuenow'] ?? null"
      [attr.aria-valuetext]="attrs()['aria-valuetext'] ?? null"
      [attr.aria-labelledby]="attrs()['aria-labelledby'] ?? null"
      [attr.aria-busy]="attrs()['aria-busy'] ?? null"
      [attr.aria-label]="label() ? null : (ariaLabel() ?? null)"
    >
      @if (bufferTransform(); as transform) {
        <div class="nexa-progress__buffer" [style.transform]="transform"></div>
      }
      <div class="nexa-progress__bar" [style.transform]="indeterminate() ? null : barTransform()"></div>
    </div>
    @if (shownAt() && shownAt() !== "top" && shownAt() !== "floating-top") {
      <ng-container [ngTemplateOutlet]="valueTemplate" />
    }
  `,
})
export class NexaProgress extends ProgressBase {
  /** Diagonal stripes on the bar. */
  readonly striped = input(false, { transform: booleanAttribute });
  /** The stripes move. */
  readonly animated = input(false, { transform: booleanAttribute });
  /** A second, lighter bar (e.g. how much of a video has downloaded). Same scale as value. */
  readonly buffer = input<number | null, unknown>(null, { transform: optionalNumber });
  /** Where the value is shown. "floating": in a small box that goes along with the end of the bar. */
  readonly valuePosition = input<ProgressValuePosition>();
  /** Visible label above the bar; also its accessible name. */
  readonly label = input<string>();
  /** Accessible name when there is no visible label. */
  readonly ariaLabel = input<string>();

  protected readonly labelId = createId("nexa-progress-label");

  protected readonly options = computed<ProgressOptions>(() => ({
    value: this.value(),
    min: this.min(),
    max: this.max(),
    size: this.size(),
    color: this.color(),
    striped: this.striped(),
    animated: this.animated(),
    buffer: this.buffer(),
    valuePosition: this.valuePosition(),
  }));
  /** Where the value is, or null when there is none. */
  protected readonly shownAt = computed(() =>
    this.showValue() && this.valueText() !== null ? this.resolved().valuePosition : null,
  );
  protected readonly at = computed(() =>
    this.shownAt()?.startsWith("floating") ? `${this.percent()}%` : null,
  );
  protected readonly className = computed(() => getProgressClassName(this.options()));
  protected readonly attrs = computed(() =>
    getProgressAttributes(this.options(), this.valueText(), this.label() ? this.labelId : null),
  );
  protected readonly barTransform = computed(() => getLinearProgressTransform(this.percent()));
  protected readonly bufferTransform = computed(() => {
    const o = this.resolved();
    if (o.buffer == null || this.indeterminate()) return null;
    return getLinearProgressTransform(getProgressPercent(o.buffer, o.min, o.max));
  });
}

/**
 * A ring, or half of one. Leave out `value` for a moving, indeterminate one. Name it with `aria-label`.
 *
 *   <nexa-circular-progress shape="half" [value]="72" showValue aria-label="Storage used" />
 *   <nexa-circular-progress [value]="72" showValue aria-label="Storage used" />
 */
@Component({
  selector: "nexa-circular-progress",
  host: {
    "[class]": "className()",
    "[attr.role]": "attrs().role",
    "[attr.aria-valuemin]": "attrs()['aria-valuemin']",
    "[attr.aria-valuemax]": "attrs()['aria-valuemax']",
    "[attr.aria-valuenow]": "attrs()['aria-valuenow'] ?? null",
    "[attr.aria-valuetext]": "attrs()['aria-valuetext'] ?? null",
    "[attr.aria-busy]": "attrs()['aria-busy'] ?? null",
  },
  template: `
    <svg [attr.viewBox]="g().viewBox" aria-hidden="true">
      <circle
        class="nexa-progress-circle__track"
        [attr.cx]="g().center"
        [attr.cy]="g().center"
        [attr.r]="g().radius"
        [attr.stroke-width]="g().strokeWidth"
        [attr.stroke-dasharray]="g().dashArray"
        [attr.transform]="g().transform"
      />
      <circle
        class="nexa-progress-circle__bar"
        [attr.cx]="g().center"
        [attr.cy]="g().center"
        [attr.r]="g().radius"
        [attr.stroke-width]="g().strokeWidth"
        [attr.stroke-dasharray]="indeterminate() ? null : (g().dashArray ?? g().circumference)"
        [attr.transform]="g().transform"
        [attr.stroke-dashoffset]="indeterminate() ? null : dashOffset()"
      />
    </svg>
    @if (showValue() && valueText() !== null) {
      <span class="nexa-progress-circle__value" aria-hidden="true">{{ valueText() }}</span>
    }
  `,
})
export class NexaCircularProgress extends ProgressBase {
  /** "circle": a ring. "half": half a circle, open at the bottom, with room for the number. */
  readonly shape = input<CircularProgressShape>("circle");

  protected readonly options = computed<ProgressOptions>(() => ({
    value: this.value(),
    min: this.min(),
    max: this.max(),
    size: this.size(),
    color: this.color(),
  }));
  protected readonly className = computed(() => getCircularProgressClassName(this.options(), this.shape()));
  protected readonly attrs = computed(() => getProgressAttributes(this.options(), this.valueText()));
  protected readonly g = computed(() =>
    getCircularProgressGeometry(CIRCULAR_PROGRESS_THICKNESS[this.resolved().size], this.shape()),
  );
  protected readonly dashOffset = computed(() =>
    getCircularProgressDashOffset(this.percent(), this.g().circumference),
  );
}
