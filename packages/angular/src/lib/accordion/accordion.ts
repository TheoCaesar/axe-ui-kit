import {
  Component,
  Directive,
  ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
} from "@angular/core";
import {
  ACCORDION_CHEVRON_ICON_PATH,
  createId,
  getAccordionClassName,
  getAccordionHeadingAttributes,
  getAccordionItemIds,
  getAccordionItemState,
  getAccordionPanelAttributes,
  getAccordionTriggerAttributes,
  handleAccordionKeyDown,
  toggleAccordionValue,
  type AccordionChevronPosition,
  type AccordionHeadingLevel,
  type AccordionOptions,
  type AccordionSize,
  type AccordionVariant,
} from "@nexa-ui/core";

/**
 *   <nexa-accordion [(value)]="open">
 *     <nexa-accordion-item value="shipping" heading="Shipping">…</nexa-accordion-item>
 *     <nexa-accordion-item value="returns" heading="Returns">…</nexa-accordion-item>
 *   </nexa-accordion>
 *
 * One item is open at a time; `multiple` allows more. `value` is always a list
 * of open items. Closed content stays in the page, so forms keep what was typed.
 */
@Component({
  selector: "nexa-accordion",
  template: "<ng-content />",
  host: { "[class]": "className()", "(keydown)": "onKeyDown($event)" },
})
export class NexaAccordion {
  readonly variant = input<AccordionVariant>();
  readonly size = input<AccordionSize>();
  readonly chevronPosition = input<AccordionChevronPosition>();
  /** A border around the variants "line" and "plain". The other two always have one. */
  readonly bordered = input(false, { transform: booleanAttribute });
  /** Several items can be open at the same time. */
  readonly multiple = input(false, { transform: booleanAttribute });
  /** The last open item can be closed again. */
  readonly collapsible = input(true, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Level of the headings (1–6); pick the one that fits the page's outline. */
  readonly headingLevel = input(3, { transform: numberAttribute });

  /** The open items. Supports `[(value)]`. */
  readonly value = model<readonly string[]>([]);

  /** @internal */
  readonly options = computed<AccordionOptions>(() => ({
    variant: this.variant(),
    size: this.size(),
    chevronPosition: this.chevronPosition(),
    bordered: this.bordered(),
    multiple: this.multiple(),
    collapsible: this.collapsible(),
    disabled: this.disabled(),
    headingLevel: this.headingLevel() as AccordionHeadingLevel,
  }));
  protected readonly className = computed(() => getAccordionClassName(this.options()));
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** Opens or closes one item, as a click does. */
  toggle(item: string): void {
    this.value.set(toggleAccordionValue(this.value(), item, this.options()));
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (!event.defaultPrevented) handleAccordionKeyDown(event, this.element);
  }
}

/** Decorative icon before an item's title: `<svg nexaAccordionIcon …>`. */
@Directive({ selector: "[nexaAccordionIcon]" })
export class NexaAccordionIcon {}

/** A title with markup, instead of the `heading` text: `<b nexaAccordionHeading>…</b>`. */
@Directive({ selector: "[nexaAccordionHeading]" })
export class NexaAccordionHeading {}

/** Replaces the chevron. It turns by 180° when the item opens. */
@Directive({ selector: "[nexaAccordionChevron]" })
export class NexaAccordionChevron {}

@Component({
  selector: "nexa-accordion-item",
  host: { class: "nexa-accordion__item", "[attr.data-state]": "panel()['data-state']" },
  template: `
    <div
      class="nexa-accordion__heading"
      [attr.role]="headingAttrs().role"
      [attr.aria-level]="headingAttrs()['aria-level']"
    >
      <button
        type="button"
        class="nexa-accordion__trigger"
        [id]="trigger().id"
        [disabled]="trigger().disabled"
        [attr.aria-expanded]="trigger()['aria-expanded']"
        [attr.aria-controls]="trigger()['aria-controls']"
        [attr.aria-disabled]="trigger()['aria-disabled'] ?? null"
        [attr.data-state]="trigger()['data-state']"
        (click)="root.toggle(value())"
      >
        <span class="nexa-accordion__icon" aria-hidden="true"
          ><ng-content select="[nexaAccordionIcon]"
        /></span>
        <span class="nexa-accordion__text">
          <ng-content select="[nexaAccordionHeading]">{{ heading() }}</ng-content>
          @if (description()) {
            <span class="nexa-accordion__description">{{ description() }}</span>
          }
        </span>
        <span class="nexa-accordion__chevron" aria-hidden="true">
          <ng-content select="[nexaAccordionChevron]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
            >
              <path [attr.d]="chevronPath" />
            </svg>
          </ng-content>
        </span>
      </button>
    </div>
    <div
      class="nexa-accordion__panel"
      [id]="panel().id"
      [attr.role]="panel().role"
      [attr.aria-labelledby]="panel()['aria-labelledby']"
      [attr.inert]="panel().inert ? '' : null"
      [attr.data-state]="panel()['data-state']"
    >
      <div class="nexa-accordion__clip">
        <div class="nexa-accordion__content"><ng-content /></div>
      </div>
    </div>
  `,
})
export class NexaAccordionItem {
  /** Unique within the accordion. */
  readonly value = input.required<string>();
  readonly heading = input<string>();
  /** Smaller text under the heading. */
  readonly description = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly root = inject(NexaAccordion);
  protected readonly chevronPath = ACCORDION_CHEVRON_ICON_PATH;
  private readonly ids = getAccordionItemIds(createId("nexa-accordion"));
  private readonly state = computed(() =>
    getAccordionItemState(this.root.value(), this.value(), this.root.options(), this.disabled()),
  );
  protected readonly headingAttrs = computed(() => getAccordionHeadingAttributes(this.root.options()));
  protected readonly trigger = computed(() => getAccordionTriggerAttributes(this.state(), this.ids));
  protected readonly panel = computed(() => getAccordionPanelAttributes(this.state(), this.ids));
}

/** Everything needed for an accordion, for one `imports` entry. */
export const NEXA_ACCORDION = [
  NexaAccordion,
  NexaAccordionItem,
  NexaAccordionIcon,
  NexaAccordionHeading,
  NexaAccordionChevron,
] as const;
