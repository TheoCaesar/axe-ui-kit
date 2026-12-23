import { Directive, type DoCheck, inject, signal } from "@angular/core";
import { type ControlValueAccessor, NgControl, Validators } from "@angular/forms";

/**
 * Connects a component to Angular forms (`[formControl]`, `formControlName`,
 * `[(ngModel)]`). The component adds `writeValue` and calls `onChange` and
 * `onTouched`; what the form knows about the field is in the signals.
 */
@Directive()
export abstract class NexaFormControl implements ControlValueAccessor, DoCheck {
  protected readonly formDisabled = signal(false);
  protected readonly controlInvalid = signal(false);
  protected readonly controlRequired = signal(false);
  private readonly ngControl = inject(NgControl, { self: true, optional: true });
  protected onChange: (value: unknown) => void = () => {};
  protected onTouched: () => void = () => {};

  constructor() {
    if (this.ngControl) this.ngControl.valueAccessor = this;
  }

  ngDoCheck(): void {
    const control = this.ngControl;
    if (!control) return;
    // Like Material: only complain after the user has been there.
    this.controlInvalid.set(!!control.invalid && (!!control.touched || !!control.dirty));
    this.controlRequired.set(!!control.control?.hasValidator(Validators.required));
  }

  abstract writeValue(value: unknown): void;
  registerOnChange(fn: (value: unknown) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }
}
