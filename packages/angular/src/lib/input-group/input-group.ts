import { Component, Directive, booleanAttribute, computed, inject, input } from "@angular/core";
import {
  createId,
  getInputGroupClassName,
  type ButtonGroupOptions,
  type ButtonVariant,
  type InputGroupOptions,
  type InputSize,
} from "@nexa-ui/core";
import { NexaButtonGroup } from "../button-group/button-group";
import { INPUT_GROUP, type InputGroupContext } from "./context";

/**
 * A field with something joined to it: a text, a dropdown or a button.
 *
 *   <nexa-input-group label="Website">
 *     <span nexaInputGroupText>https://</span>
 *     <nexa-input placeholder="example.com" [(value)]="site" />
 *     <button nexaButton>Copy</button>
 *   </nexa-input-group>
 */
@Component({
  selector: "nexa-input-group",
  providers: [
    { provide: INPUT_GROUP, useExisting: NexaInputGroup },
    // The buttons take the size and look of the group.
    { provide: NexaButtonGroup, useFactory: () => ({ options: inject(NexaInputGroup).forButtons }) },
  ],
  host: { "[class]": "className()" },
  template: `
    @if (label()) {
      <label class="nexa-input__label" [id]="labelId()" [attr.for]="inputId">
        {{ label() }}
        @if (required()) {
          <span class="nexa-input__required" aria-hidden="true">*</span>
        }
      </label>
    }
    <div class="nexa-input-group__row" role="group" [attr.aria-labelledby]="labelId()"><ng-content /></div>
    @if (describedBy(); as id) {
      <div class="nexa-input__footer">
        <p [class]="showError() ? 'nexa-input__error' : 'nexa-input__helper'" [id]="id">
          {{ showError() ? errorText() : helperText() }}
        </p>
      </div>
    }
  `,
})
export class NexaInputGroup implements InputGroupContext {
  readonly variant = input<InputGroupOptions["variant"]>();
  /** Also for the fields and buttons in it. */
  readonly size = input<InputSize>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readOnly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly fullWidth = input(false, { transform: booleanAttribute });
  /** Belongs to the first nexa-input in it. */
  readonly label = input<string>();
  readonly helperText = input<string>();
  /** Shown instead of the helper text while `invalid` is true. */
  readonly errorText = input<string>();
  /** Look of the buttons in it. */
  readonly buttonVariant = input<ButtonVariant>("secondary");

  private readonly baseId = createId("nexa-input-group");
  /** @internal */
  readonly inputId = `${this.baseId}-input`;
  /** @internal */
  readonly labelId = computed(() => (this.label() ? `${this.baseId}-label` : null));
  protected readonly showError = computed(() => this.invalid() && !!this.errorText());
  /** @internal */
  readonly describedBy = computed(() =>
    this.showError() || this.helperText() ? `${this.baseId}-text` : null,
  );
  /** @internal */
  readonly options = computed<InputGroupOptions>(() => ({
    variant: this.variant(),
    size: this.size(),
    disabled: this.disabled(),
    readOnly: this.readOnly(),
    required: this.required(),
    invalid: this.invalid(),
    fullWidth: this.fullWidth(),
  }));
  /** @internal */
  readonly forButtons = computed<ButtonGroupOptions>(() => ({
    variant: this.buttonVariant(),
    size: this.size(),
    disabled: this.disabled(),
  }));
  protected readonly className = computed(() => getInputGroupClassName(this.options()));
}

/** A text or icon joined to the field, such as "https://" or "kg". */
@Directive({ selector: "[nexaInputGroupText]", host: { class: "nexa-input-group__text" } })
export class NexaInputGroupText {}

/** Everything needed for an input group, for one `imports` entry. */
export const NEXA_INPUT_GROUP = [NexaInputGroup, NexaInputGroupText] as const;
