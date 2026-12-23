import { Directive, booleanAttribute, computed, input } from "@angular/core";
import {
  getButtonGroupClassName,
  type ButtonColor,
  type ButtonGroupOptions,
  type ButtonGroupOrientation,
  type ButtonSize,
  type ButtonVariant,
} from "@nexa-ui/core";

/**
 * Buttons that belong together. Name it with `aria-label`.
 *
 *   <nexa-button-group aria-label="Save" variant="secondary">
 *     <button nexaButton>Save</button>
 *     <button nexaButton>Save as</button>
 *   </nexa-button-group>
 */
@Directive({
  selector: "nexa-button-group",
  host: { role: "group", "[class]": "className()" },
})
export class NexaButtonGroup {
  /** For all buttons in the group. A button can still choose its own. */
  readonly variant = input<ButtonVariant>();
  readonly color = input<ButtonColor>();
  readonly size = input<ButtonSize>();
  /** All buttons are off. */
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly orientation = input<ButtonGroupOrientation>();
  /** The buttons touch each other, and only the ends are round. `false`: with space between. */
  readonly attached = input(true, { transform: booleanAttribute });
  /** As wide as the space there is, with equal buttons. Buttons with only an icon keep their size. */
  readonly fullWidth = input(false, { transform: booleanAttribute });

  /** @internal */
  readonly options = computed<ButtonGroupOptions>(() => ({
    variant: this.variant(),
    color: this.color(),
    size: this.size(),
    disabled: this.disabled(),
    orientation: this.orientation(),
    attached: this.attached(),
    fullWidth: this.fullWidth(),
  }));
  protected readonly className = computed(() => getButtonGroupClassName(this.options()));
}

/** A text between the buttons, such as "2 of 5". */
@Directive({ selector: "[nexaButtonGroupText]", host: { class: "nexa-button-group__text" } })
export class NexaButtonGroupText {}

/** Everything needed for a button group, for one `imports` entry. */
export const NEXA_BUTTON_GROUP = [NexaButtonGroup, NexaButtonGroupText] as const;
