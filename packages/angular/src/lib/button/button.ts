import { DestroyRef, ElementRef, Component, booleanAttribute, computed, inject, input } from "@angular/core";
import {
  getButtonAttributes,
  getButtonClassName,
  getGroupedButtonOptions,
  isButtonInert,
  type ButtonColor,
  type ButtonOptions,
  type ButtonSize,
  type ButtonType,
  type ButtonVariant,
} from "@nexa-ui/core";
import { NexaButtonGroup } from "../button-group/button-group";

/**
 * Angular wrapper around the headless button in @nexa-ui/core.
 *
 * Used as an attribute on a native <button>, like Angular Material:
 *   <button nexaButton variant="secondary" (click)="save()">Save</button>
 *   <a nexaButton routerLink="/start">Start</a>
 * On an <a> it looks the same, but goes to a page.
 * Keeping the real element means keyboard, focus and form behaviour
 * come from the browser for free.
 *
 * Add "@nexa-ui/tokens/nexa-ui.css" to your app's global styles for the look.
 */
@Component({
  selector: "button[nexaButton], a[nexaButton]",
  template: "<ng-content />",
  host: {
    "[class]": "className()",
    "[attr.type]": "isLink ? null : attrs().type",
    "[attr.disabled]": "attrs().disabled && !isLink ? '' : null",
    "[attr.tabindex]": "attrs().disabled && isLink ? -1 : null",
    "[attr.aria-disabled]": "attrs()['aria-disabled'] ?? null",
    "[attr.aria-busy]": "attrs()['aria-busy'] ?? null",
    "[attr.data-variant]": "attrs()['data-variant']",
    "[attr.data-size]": "attrs()['data-size']",
  },
})
export class NexaButton {
  readonly variant = input<ButtonVariant>();
  /** Fills a primary button, tints a secondary one, colours the text of a ghost. Say it in words or an icon too. */
  readonly color = input<ButtonColor>();
  /** Square, for one icon. Give it a name: `aria-label`, or `nexaTooltip` with `tooltipRelationship="label"`. */
  readonly iconOnly = input(false, { transform: booleanAttribute });
  readonly size = input<ButtonSize>();
  readonly type = input<ButtonType>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly fullWidth = input(false, { transform: booleanAttribute });

  private readonly group = inject(NexaButtonGroup, { optional: true });

  /** Inputs gathered into the shape the core understands, with those of the group around it. */
  protected readonly options = computed(() => getGroupedButtonOptions(this.own(), this.group?.options()));
  /** For the buttons that extend this one: what they are without inputs. */
  protected readonly defaults: Pick<ButtonOptions, "variant" | "iconOnly"> = {};
  private readonly own = computed<ButtonOptions>(() => ({
    variant: this.variant() ?? this.defaults.variant,
    color: this.color(),
    iconOnly: this.iconOnly() || this.defaults.iconOnly,
    size: this.size(),
    type: this.type(),
    disabled: this.disabled(),
    loading: this.loading(),
    fullWidth: this.fullWidth(),
  }));

  protected readonly className = computed(() => getButtonClassName(this.options()));
  protected readonly attrs = computed(() => getButtonAttributes(this.options()));

  protected readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly isLink = this.element.tagName === "A";

  constructor() {
    // A loading button stays focusable, so the browser still fires "click".
    // This capture-phase listener runs before the user's (click) handlers on
    // the same element and stops them while the button is inert.
    const { element } = this;
    const swallow = (event: Event) => {
      if (isButtonInert(this.options())) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };
    element.addEventListener("click", swallow, { capture: true });
    inject(DestroyRef).onDestroy(() => element.removeEventListener("click", swallow, { capture: true }));
  }
}
