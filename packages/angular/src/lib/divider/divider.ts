import { Component, Directive, booleanAttribute, computed, contentChild, input } from "@angular/core";
import {
  getDividerAttributes,
  getDividerClassName,
  type DividerInset,
  type DividerLabelPosition,
  type DividerOptions,
  type DividerOrientation,
  type DividerSize,
  type DividerSpacing,
  type DividerVariant,
} from "@nexa-ui/core";

/** Your own content in the line, such as an icon: `<svg nexaDividerLabel …>`. */
@Directive({ selector: "[nexaDividerLabel]" })
export class NexaDividerLabel {}

/**
 * A line between things.
 *
 *   <nexa-divider />
 *   <nexa-divider spacing="md" label="or" />
 *   <nexa-divider orientation="vertical" />      between things in a row
 */
@Component({
  selector: "nexa-divider",
  host: {
    "[class]": "className()",
    "[attr.role]": "attrs().role ?? null",
    "[attr.aria-orientation]": "attrs()['aria-orientation'] ?? null",
  },
  template: `
    @if (hasLabel()) {
      <span class="nexa-divider__label"><ng-content select="[nexaDividerLabel]" />{{ label() }}</span>
    }
  `,
})
export class NexaDivider {
  /** A text in the line, such as "or". */
  readonly label = input<string>();
  readonly orientation = input<DividerOrientation>();
  readonly variant = input<DividerVariant>();
  readonly size = input<DividerSize>();
  readonly spacing = input<DividerSpacing>();
  readonly inset = input<DividerInset>();
  readonly labelPosition = input<DividerLabelPosition>();
  readonly decorative = input(false, { transform: booleanAttribute });

  private readonly customLabel = contentChild(NexaDividerLabel);
  protected readonly hasLabel = computed(() => !!this.label() || !!this.customLabel());
  private readonly options = computed<DividerOptions>(() => ({
    orientation: this.orientation(),
    variant: this.variant(),
    size: this.size(),
    spacing: this.spacing(),
    inset: this.inset(),
    labelPosition: this.labelPosition(),
    decorative: this.decorative(),
  }));
  protected readonly className = computed(() => getDividerClassName(this.options(), this.hasLabel()));
  protected readonly attrs = computed(() => getDividerAttributes(this.options(), this.hasLabel()));
}
