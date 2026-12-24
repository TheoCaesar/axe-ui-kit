import { Component, Directive, booleanAttribute, computed, input, model } from "@angular/core";
import {
  ACCORDION_CHEVRON_ICON_PATH,
  createId,
  getCollapsibleClassName,
  getCollapsibleTriggerAttributes,
  type CollapsibleChevronPosition,
  type CollapsibleSize,
  type CollapsibleVariant,
} from "@nexa-ui/core";
import { NexaPathIcon } from "../utils/icon";

/** Decorative icon before the text: `<svg nexaCollapsibleIcon …>`. */
@Directive({ selector: "[nexaCollapsibleIcon]" })
export class NexaCollapsibleIcon {}

/**
 * One button that shows and hides what is below it.
 *
 *   <nexa-collapsible label="Show details" openLabel="Hide details">…</nexa-collapsible>
 */
@Component({
  selector: "nexa-collapsible",
  imports: [NexaPathIcon],
  host: { "[class]": "className()", "[attr.data-state]": "open() ? 'open' : 'closed'" },
  template: `
    <button
      type="button"
      class="nexa-collapsible__trigger"
      [disabled]="disabled()"
      [attr.aria-expanded]="attrs()['aria-expanded']"
      [attr.aria-controls]="panelId"
      (click)="open.set(!open())"
    >
      <span class="nexa-collapsible__icon" aria-hidden="true"
        ><ng-content select="[nexaCollapsibleIcon]"
      /></span>
      <span class="nexa-collapsible__text">
        {{ open() ? (openLabel() ?? label()) : label() }}
        @if (description()) {
          <span class="nexa-collapsible__description">{{ description() }}</span>
        }
      </span>
      @if (chevronPosition() !== "none") {
        <span class="nexa-collapsible__chevron" aria-hidden="true">
          <svg nexaPathIcon [d]="chevronPath" />
        </span>
      }
    </button>
    <div class="nexa-collapsible__panel" [id]="panelId" [attr.inert]="open() ? null : ''">
      <div class="nexa-collapsible__clip">
        <div class="nexa-collapsible__content"><ng-content /></div>
      </div>
    </div>
  `,
})
export class NexaCollapsible {
  /** The text of the button. */
  readonly label = input.required<string>();
  /** Another text while it is open, such as "Hide details". */
  readonly openLabel = input<string>();
  /** A second line below the text. */
  readonly description = input<string>();
  /** "plain": only the text. "subtle": a soft background. "outline": a white box with a line around it. */
  readonly variant = input<CollapsibleVariant>();
  readonly size = input<CollapsibleSize>();
  readonly chevronPosition = input<CollapsibleChevronPosition>("end");
  /** The button is as wide as its text, not as its container. */
  readonly inline = input(false, { transform: booleanAttribute });
  /** A thin line around "subtle", for a place where its colour alone is not enough. */
  readonly bordered = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Supports `[(open)]`. */
  readonly open = model(false);

  protected readonly panelId = createId("nexa-collapsible");
  protected readonly chevronPath = ACCORDION_CHEVRON_ICON_PATH;
  protected readonly attrs = computed(() => getCollapsibleTriggerAttributes(this.open(), this.panelId));
  protected readonly className = computed(() =>
    getCollapsibleClassName({
      variant: this.variant(),
      size: this.size(),
      chevronPosition: this.chevronPosition(),
      inline: this.inline(),
      bordered: this.bordered(),
    }),
  );
}

/** Everything in this file, for one `imports` entry. */
export const NEXA_COLLAPSIBLE = [NexaCollapsible, NexaCollapsibleIcon] as const;
