import { Component, computed, input } from "@angular/core";
import {
  SPINNER_DEFAULT_LABEL,
  getSpinnerAttributes,
  getSpinnerClassName,
  type SpinnerColor,
  type SpinnerSize,
  type SpinnerSpeed,
  type SpinnerThickness,
} from "@axe-ui/core";

/**
 * A turning ring for waits of unknown length.
 *
 *   <axe-spinner />
 *   <axe-spinner size="sm" color="current" [label]="null" />   inside a busy button
 */
@Component({
  selector: "axe-spinner",
  host: {
    "[class]": "className()",
    "[attr.role]": "attrs().role ?? null",
    "[attr.aria-hidden]": "attrs()['aria-hidden'] ?? null",
  },
  template: `
    <span class="axe-spinner__circle"></span>
    @if (label()) {
      <span class="axe-spinner__label">{{ label() }}</span>
    }
  `,
})
export class AxeSpinner {
  readonly size = input<SpinnerSize>();
  readonly color = input<SpinnerColor>();
  readonly thickness = input<SpinnerThickness>();
  readonly speed = input<SpinnerSpeed>();
  /** Read by screen readers when the spinner appears. `null` makes it decorative. */
  readonly label = input<string | null>(SPINNER_DEFAULT_LABEL);

  protected readonly className = computed(() =>
    getSpinnerClassName({
      size: this.size(),
      color: this.color(),
      thickness: this.thickness(),
      speed: this.speed(),
    }),
  );
  protected readonly attrs = computed(() => getSpinnerAttributes(this.label()));
}
