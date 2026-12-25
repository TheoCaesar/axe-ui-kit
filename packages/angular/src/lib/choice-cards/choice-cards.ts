import { Component, Directive, booleanAttribute, computed, inject, input, model } from "@angular/core";
import {
  CHOICE_CARD_CHECK_ICON_PATH,
  blocksChoiceKey,
  createId,
  getColumnsTemplate,
  getChoiceCardsClassName,
  getNextChoices,
  isChoiceDisabled,
  toListboxValues,
  type ChoiceCardsOptions,
} from "@nexa-ui/core";
import { optionalNumber } from "../utils/floating";
import { NexaFormControl } from "../utils/form-control";
import { NexaPathIcon } from "../utils/icon";

/**
 * Choose one thing, or more with `multiple`, each with room for a picture and a text.
 *
 *   <nexa-choice-cards label="Plan" [(value)]="plan">
 *     <nexa-choice-card value="solo" cardTitle="Solo" description="For one person" />
 *     <nexa-choice-card value="team" cardTitle="Team" description="Up to 10 people">
 *       <span nexaChoiceCardEnd>€ 29</span>
 *     </nexa-choice-card>
 *   </nexa-choice-cards>
 *
 * Works with `[formControl]` and `[(ngModel)]` too.
 */
@Component({
  selector: "nexa-choice-cards",
  host: {
    "[class]": "className()",
    "[style.--nexa-choice-columns]": "columnsTemplate()",
    "[attr.role]": "multiple() ? 'group' : 'radiogroup'",
    "[attr.aria-label]": "label() ? null : (ariaLabel() ?? null)",
    "[attr.aria-labelledby]": "label() ? baseId + '-label' : null",
    "[attr.aria-describedby]": "showError() || helperText() ? baseId + '-text' : null",
    "[attr.aria-invalid]": "!multiple() && options().invalid ? true : null",
    "[attr.aria-required]": "!multiple() && options().required ? true : null",
    "[attr.aria-readonly]": "!multiple() && readOnly() ? true : null",
    "(focusout)": "onTouched()",
  },
  template: `
    @if (label()) {
      <span class="nexa-choice-cards__label" [id]="baseId + '-label'">
        {{ label() }}
        @if (options().required) {
          <span class="nexa-choice-cards__required" aria-hidden="true">*</span>
        }
      </span>
    }
    <div class="nexa-choice-cards__items"><ng-content /></div>
    @if (showError()) {
      <p class="nexa-choice-cards__error" [id]="baseId + '-text'">{{ errorText() }}</p>
    } @else if (helperText()) {
      <p class="nexa-choice-cards__helper" [id]="baseId + '-text'">{{ helperText() }}</p>
    }
  `,
})
export class NexaChoiceCards extends NexaFormControl {
  readonly variant = input<ChoiceCardsOptions["variant"]>();
  readonly size = input<ChoiceCardsOptions["size"]>();
  readonly color = input<ChoiceCardsOptions["color"]>();
  /** Where the round or square mark is. */
  readonly mark = input<ChoiceCardsOptions["mark"]>();
  /** "stacked": the picture above the text. */
  readonly layout = input<ChoiceCardsOptions["layout"]>();
  /** How many next to each other. Default: as many as fit. */
  readonly columns = input(undefined, { transform: optionalNumber });
  protected readonly columnsTemplate = computed(() => getColumnsTemplate(this.columns()));
  readonly bordered = input(false, { transform: booleanAttribute });
  /** Choose more than one; `value` is then a list. */
  readonly multiple = input(false, { transform: booleanAttribute });
  /** With `multiple`: no more than this many. */
  readonly max = input(undefined, { transform: optionalNumber });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readOnly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly label = input<string>();
  readonly helperText = input<string>();
  /** Shown instead of the helper text while the field is invalid. */
  readonly errorText = input<string>();
  /** Accessible name when there is no visible label. */
  readonly ariaLabel = input<string>();
  /** Name for plain HTML forms. */
  readonly name = input<string>();
  /** The chosen value or null, or a list with `multiple`. Supports `[(value)]`. */
  // `any`, like nexa-select: the type depends on `multiple`, which a template can't express.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly value = model<any>(null);

  protected readonly baseId = createId("nexa-choice-cards");
  /** @internal */
  readonly inputName = computed(() => this.name() ?? this.baseId);
  /** @internal */
  readonly values = computed(() => toListboxValues(this.value()));
  /** @internal */
  readonly options = computed<ChoiceCardsOptions>(() => ({
    variant: this.variant(),
    size: this.size(),
    color: this.color(),
    mark: this.mark(),
    layout: this.layout(),
    columns: this.columns(),
    bordered: this.bordered(),
    multiple: this.multiple(),
    max: this.max(),
    disabled: this.disabled() || this.formDisabled(),
    readOnly: this.readOnly(),
    required: this.required() || this.controlRequired(),
    invalid: this.invalid() || this.controlInvalid(),
  }));
  protected readonly className = computed(() => getChoiceCardsClassName(this.options()));
  protected readonly showError = computed(() => !!this.options().invalid && !!this.errorText());

  writeValue(value: unknown): void {
    this.value.set(value ?? null);
  }
  /** @internal */
  choose(value: string): void {
    const values = this.values();
    const next = getNextChoices(values, value, { multiple: this.multiple(), max: this.max() });
    if (next === values) return;
    const result = this.multiple() ? [...next] : (next[0] ?? null);
    this.value.set(result);
    this.onChange(result);
  }
}

/** An icon, logo or picture of a card. */
@Directive({ selector: "[nexaChoiceCardMedia]" })
export class NexaChoiceCardMedia {}
/** At the end of a card, such as a price or a badge. */
@Directive({ selector: "[nexaChoiceCardEnd]" })
export class NexaChoiceCardEnd {}

/** One card in nexa-choice-cards. Its content goes below the description. */
@Component({
  selector: "nexa-choice-card",
  imports: [NexaPathIcon],
  host: { style: "display: contents" },
  template: `
    <label
      class="nexa-choice-card"
      [attr.data-checked]="checked() ? '' : null"
      [attr.data-disabled]="off() ? '' : null"
    >
      <input
        class="nexa-choice-card__input"
        [type]="multiple() ? 'checkbox' : 'radio'"
        [name]="group.inputName()"
        [value]="value()"
        [checked]="checked()"
        [disabled]="off()"
        [required]="!!group.options().required && !multiple()"
        [attr.aria-labelledby]="id + '-title'"
        [attr.aria-describedby]="id + '-text ' + id + '-end'"
        [attr.aria-invalid]="multiple() && group.options().invalid ? true : null"
        [attr.aria-readonly]="multiple() && group.options().readOnly ? true : null"
        (keydown)="onKeyDown($event)"
        (click)="onClick($event)"
        (change)="onChange($event)"
      />
      <span [class]="markClass()" aria-hidden="true">
        @if (multiple()) {
          <svg nexaPathIcon [d]="checkPath" />
        }
      </span>
      <span class="nexa-choice-card__media" aria-hidden="true"
        ><ng-content select="[nexaChoiceCardMedia]"
      /></span>
      <span class="nexa-choice-card__text">
        <span class="nexa-choice-card__title" [id]="id + '-title'">{{ cardTitle() }}</span>
        @if (description()) {
          <span class="nexa-choice-card__description" [id]="id + '-text'">{{ description() }}</span>
        }
        <ng-content />
      </span>
      <span class="nexa-choice-card__end" [id]="id + '-end'"
        ><ng-content select="[nexaChoiceCardEnd]"
      /></span>
    </label>
  `,
})
export class NexaChoiceCard {
  readonly value = input.required<string>();
  readonly cardTitle = input.required<string>();
  readonly description = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly group = inject(NexaChoiceCards);
  protected readonly id = createId("nexa-choice-card");
  protected readonly checkPath = CHOICE_CARD_CHECK_ICON_PATH;
  protected readonly multiple = computed(() => !!this.group.options().multiple);
  protected readonly checked = computed(() => this.group.values().includes(this.value()));
  protected readonly off = computed(() =>
    isChoiceDisabled(this.group.values(), this.value(), this.group.options(), this.disabled()),
  );
  protected readonly markClass = computed(
    () => `nexa-choice-card__mark${this.multiple() ? " nexa-choice-card__mark--check" : ""}`,
  );

  protected onKeyDown(event: KeyboardEvent): void {
    if (blocksChoiceKey(event.key, this.group.options())) event.preventDefault();
  }
  protected onClick(event: Event): void {
    if (this.group.options().readOnly) event.preventDefault();
  }
  protected onChange(event: Event): void {
    this.group.choose(this.value());
    // When the group didn't take it, the box shows what is really chosen.
    (event.target as HTMLInputElement).checked = this.checked();
  }
}

/** Everything needed for choice cards, for one `imports` entry. */
export const NEXA_CHOICE_CARDS = [
  NexaChoiceCards,
  NexaChoiceCard,
  NexaChoiceCardMedia,
  NexaChoiceCardEnd,
] as const;
