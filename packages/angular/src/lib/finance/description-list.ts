import { Component, Directive, booleanAttribute, computed, input } from "@angular/core";
import {
  getDescriptionListClassName,
  type DescriptionListLayout,
  type DescriptionListOptions,
  type DescriptionListSize,
} from "@nexa-ui/core";

/**
 * Names with their values, such as the details of a payment.
 *
 *   <dl nexaDescriptionList>
 *     <div nexaDescriptionItem label="Reference">Rent January</div>
 *   </dl>
 */
@Directive({ selector: "dl[nexaDescriptionList]", host: { "[class]": "className()" } })
export class NexaDescriptionList {
  /** Values at the other side, right after the names, or below them. */
  readonly layout = input<DescriptionListLayout>();
  /** Side by side, when there is room. */
  readonly columns = input<1 | 2 | 3>();
  readonly size = input<DescriptionListSize>();
  /** Lines between the rows. */
  readonly divided = input(false, { transform: booleanAttribute });
  /** Every second row has a soft colour. */
  readonly striped = input(false, { transform: booleanAttribute });
  /** Default "none": only the text, for in a card. The others give it a box of its own. */
  readonly variant = input<DescriptionListOptions["variant"]>();
  readonly bordered = input(false, { transform: booleanAttribute });

  protected readonly className = computed(() =>
    getDescriptionListClassName({
      layout: this.layout(),
      columns: this.columns(),
      size: this.size(),
      divided: this.divided(),
      striped: this.striped(),
      variant: this.variant(),
      bordered: this.bordered(),
    }),
  );
}

/** One name with its value. `nexaDescriptionAction` puts something behind it, such as a copy button. */
@Component({
  selector: "div[nexaDescriptionItem]",
  host: {
    class: "nexa-description-list__item",
    "[class.nexa-description-list__item--wide]": "wide()",
  },
  template: `
    <dt class="nexa-description-list__label">{{ label() }}</dt>
    <dd class="nexa-description-list__value">
      <span class="nexa-description-list__text"><ng-content /></span>
      <ng-content select="[nexaDescriptionAction]" />
      @if (hint()) {
        <span class="nexa-description-list__hint">{{ hint() }}</span>
      }
    </dd>
  `,
})
export class NexaDescriptionItem {
  readonly label = input.required<string>();
  /** Small text below the value. */
  readonly hint = input<string>();
  /** Over all columns. */
  readonly wide = input(false, { transform: booleanAttribute });
}
export const NEXA_DESCRIPTION_LIST = [NexaDescriptionList, NexaDescriptionItem] as const;
