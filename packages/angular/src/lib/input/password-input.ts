import {
  Component,
  type DoCheck,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  signal,
  viewChild,
} from "@angular/core";
import {
  type AbstractControl,
  type ControlValueAccessor,
  NgControl,
  type ValidatorFn,
  Validators,
} from "@angular/forms";
import {
  createId,
  evaluatePasswordRules,
  getDefaultPasswordRules,
  getPasswordClassName,
  getPasswordIds,
  getPasswordMeterAttributes,
  getPasswordRulesSummary,
  getPasswordStrength,
  getPasswordToggleAttributes,
  PASSWORD_STRENGTH_LABELS,
  type InputSize,
  type InputVariant,
  type PasswordRule,
  type PasswordStrengthLevel,
} from "@nexa-ui/core";
import { NexaInput } from "./input";

/**
 * Validator for Angular forms: fails with `{ passwordRules: { unmet: ["uppercase", …] } }`
 * while any rule is not met. Use the same rules you give the component.
 *
 *   password = new FormControl("", [Validators.required, passwordRulesValidator(rules)]);
 */
export function passwordRulesValidator(
  rules: readonly PasswordRule[] = getDefaultPasswordRules(),
): ValidatorFn {
  return (control: AbstractControl) => {
    const value = control.value as string | null;
    if (!value) return null; // leave empty values to Validators.required
    const unmet = evaluatePasswordRules(value, rules)
      .filter((r) => !r.met)
      .map((r) => r.id);
    return unmet.length ? { passwordRules: { unmet } } : null;
  };
}

/**
 * Password field: <nexa-input> with a show/hide toggle, plus an optional live
 * requirements checklist and strength meter. Works with `[(value)]`,
 * reactive forms and ngModel, like <nexa-input>.
 *
 *   <nexa-password-input label="New password" rules showStrength [formControl]="password" />
 *   <nexa-password-input label="New password" [rules]="myRules" />
 */
@Component({
  selector: "nexa-password-input",
  imports: [NexaInput],
  host: { "[class]": "className()", "(focusout)": "onTouched()" },
  template: `
    <nexa-input
      [label]="label()"
      [helperText]="helperText()"
      [errorText]="errorText()"
      [variant]="variant()"
      [size]="size()"
      [disabled]="isDisabled()"
      [readOnly]="readOnly()"
      [required]="isRequired()"
      [invalid]="invalid() || controlInvalid()"
      [loading]="loading()"
      [showCount]="showCount()"
      [maxLength]="maxLength()"
      [placeholder]="placeholder()"
      [name]="name()"
      [autocomplete]="resolvedAutocomplete()"
      [ariaLabel]="ariaLabel()"
      [inputId]="resolvedInputId()"
      [ariaDescribedBy]="hasRules() ? ids.rules : undefined"
      [type]="visible() ? 'text' : 'password'"
      [spellcheck]="false"
      autocapitalize="off"
      fullWidth
      [value]="value()"
      (valueChange)="setValue($event)"
    >
      @if (!hideToggle()) {
        <button
          nexaSuffix
          class="nexa-password__toggle"
          [attr.type]="toggleAttrs().type"
          [attr.aria-label]="toggleAttrs()['aria-label']"
          [attr.aria-pressed]="toggleAttrs()['aria-pressed']"
          [attr.aria-controls]="toggleAttrs()['aria-controls']"
          [disabled]="isDisabled()"
          (mousedown)="$event.preventDefault()"
          (click)="toggle()"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            @if (visible()) {
              <path
                d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.2 3.2M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"
              />
              <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
              <path d="m2 2 20 20" />
            } @else {
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
              <circle cx="12" cy="12" r="3" />
            }
          </svg>
        </button>
      }
    </nexa-input>
    @if (showStrength()) {
      <div class="nexa-password__strength" [attr.data-level]="strength().level" [id]="ids.strength">
        <div
          class="nexa-password__meter"
          [attr.role]="meterAttrs().role"
          [attr.aria-label]="meterAttrs()['aria-label']"
          [attr.aria-valuemin]="meterAttrs()['aria-valuemin']"
          [attr.aria-valuemax]="meterAttrs()['aria-valuemax']"
          [attr.aria-valuenow]="meterAttrs()['aria-valuenow']"
          [attr.aria-valuetext]="meterAttrs()['aria-valuetext']"
        >
          @for (n of segments; track n) {
            <span
              class="nexa-password__segment"
              [attr.data-filled]="n <= strength().score ? '' : null"
            ></span>
          }
        </div>
        <span class="nexa-password__strength-label" aria-hidden="true">{{ strengthText() }}</span>
      </div>
    }
    @if (hasRules()) {
      <ul class="nexa-password__rules" [id]="ids.rules" [attr.aria-label]="rulesLabel()">
        @for (rule of results(); track rule.id) {
          <li class="nexa-password__rule" [class.nexa-password__rule--met]="rule.met">
            <span class="nexa-password__rule-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                focusable="false"
              >
                @if (rule.met) {
                  <path d="m5 12 5 5 9-10" />
                } @else {
                  <circle cx="12" cy="12" r="4" />
                }
              </svg>
            </span>
            <span
              >{{ rule.label
              }}<span class="nexa-password__sr-only"
                >: {{ rule.met ? ruleMetLabel() : ruleUnmetLabel() }}</span
              ></span
            >
          </li>
        }
      </ul>
      <!-- Polite live region: its text changes only when the met count changes. -->
      <span class="nexa-password__sr-only" aria-live="polite" aria-atomic="true">{{ summary() }}</span>
    }
  `,
})
export class NexaPasswordInput implements ControlValueAccessor, DoCheck {
  // Same as <nexa-input>.
  readonly variant = input<InputVariant>();
  readonly size = input<InputSize>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readOnly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly showCount = input(false, { transform: booleanAttribute });
  readonly fullWidth = input(false, { transform: booleanAttribute });
  readonly label = input<string>();
  readonly helperText = input<string>();
  readonly errorText = input<string>();
  readonly placeholder = input<string>();
  readonly name = input<string>();
  /** Defaults to "new-password" with rules, "current-password" without. */
  readonly autocomplete = input<string>();
  readonly maxLength = input<number | undefined, unknown>(undefined, {
    transform: (v: unknown) => (v == null || v === "" ? undefined : numberAttribute(v)),
  });
  readonly ariaLabel = input<string>();
  readonly inputId = input<string>();

  /** Accessible name of the show/hide toggle (pressed = shown). */
  readonly toggleLabel = input("Show password");
  readonly hideToggle = input(false, { transform: booleanAttribute });
  /**
   * Requirements checklist. Empty attribute or `true` uses the default rules;
   * pass an array for your own (see `passwordRules` in @nexa-ui/core).
   */
  readonly rules = input<PasswordRule[] | boolean, unknown>(false, {
    transform: (v: unknown) => (Array.isArray(v) ? (v as PasswordRule[]) : booleanAttribute(v)),
  });
  readonly rulesLabel = input("Password must contain:");
  readonly ruleMetLabel = input("met");
  readonly ruleUnmetLabel = input("not met");
  readonly showStrength = input(false, { transform: booleanAttribute });
  readonly strengthLabels = input<Partial<Record<PasswordStrengthLevel, string>>>({});

  /** The password. Supports `[(value)]`. */
  readonly value = model("");
  /** Password shown as text. Supports `[(visible)]`. */
  readonly visible = model(false);

  protected readonly ids = getPasswordIds(createId("nexa-password"));
  protected readonly segments = [1, 2, 3, 4];
  protected readonly resolvedInputId = computed(() => this.inputId() ?? `${this.ids.rules}-input`);

  private readonly formDisabled = signal(false);
  protected readonly controlInvalid = signal(false);
  private readonly controlRequired = signal(false);
  private readonly ngControl = inject(NgControl, { self: true, optional: true });
  private readonly field = viewChild.required(NexaInput);

  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  protected readonly isRequired = computed(() => this.required() || this.controlRequired());

  private readonly ruleList = computed(() => {
    const rules = this.rules();
    return rules === true ? getDefaultPasswordRules() : Array.isArray(rules) ? rules : [];
  });
  protected readonly results = computed(() => evaluatePasswordRules(this.value(), this.ruleList()));
  protected readonly hasRules = computed(() => this.results().length > 0);
  protected readonly summary = computed(() => (this.value() ? getPasswordRulesSummary(this.results()) : ""));
  protected readonly strength = computed(() =>
    getPasswordStrength(this.value(), this.hasRules() ? this.ruleList() : undefined),
  );
  protected readonly strengthText = computed(
    () => ({ ...PASSWORD_STRENGTH_LABELS, ...this.strengthLabels() })[this.strength().level],
  );
  protected readonly meterAttrs = computed(() =>
    getPasswordMeterAttributes(this.strength(), this.strengthText()),
  );
  protected readonly toggleAttrs = computed(() =>
    getPasswordToggleAttributes(this.visible(), this.resolvedInputId(), this.toggleLabel()),
  );
  protected readonly resolvedAutocomplete = computed(
    () => this.autocomplete() ?? (this.hasRules() ? "new-password" : "current-password"),
  );
  protected readonly className = computed(() => getPasswordClassName({ fullWidth: this.fullWidth() }));

  private onChange: (value: string) => void = () => {};
  protected onTouched: () => void = () => {};

  constructor() {
    if (this.ngControl) this.ngControl.valueAccessor = this;
  }

  ngDoCheck(): void {
    const control = this.ngControl;
    if (!control) return;
    this.controlInvalid.set(!!control.invalid && (!!control.touched || !!control.dirty));
    this.controlRequired.set(!!control.control?.hasValidator(Validators.required));
  }

  focus(): void {
    this.field().focus();
  }

  toggle(): void {
    this.visible.set(!this.visible());
  }

  protected setValue(value: string): void {
    this.value.set(value);
    this.onChange(value);
  }

  writeValue(value: unknown): void {
    this.value.set(value == null ? "" : String(value));
  }
  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }
}
