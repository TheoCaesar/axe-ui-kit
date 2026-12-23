import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import type { CheckedState } from "@nexa-ui/core";
import { NexaCheckbox } from "./checkbox";

@Component({
  imports: [NexaCheckbox],
  template: `<nexa-checkbox [(checked)]="checked" [readOnly]="readOnly()" helperText="Optional"
    >Accept</nexa-checkbox
  >`,
})
class PlainHost {
  readonly checked = signal<CheckedState>(false);
  readonly readOnly = signal(false);
}

@Component({
  imports: [NexaCheckbox, ReactiveFormsModule],
  template: `<nexa-checkbox [formControl]="control" errorText="Please accept">Terms</nexa-checkbox>`,
})
class FormHost {
  readonly control = new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] });
}

function box(root: HTMLElement): HTMLInputElement {
  const el = root.querySelector<HTMLInputElement>("input[type=checkbox]");
  if (!el) throw new Error("no checkbox");
  return el;
}

describe("NexaCheckbox", () => {
  it("toggles through [(checked)] and reflects state in classes", () => {
    const fixture = TestBed.createComponent(PlainHost);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const input = box(root);
    expect(input.getAttribute("aria-describedby")).toBe(root.querySelector(".nexa-checkbox__helper")?.id);

    input.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.checked()).toBe(true);
    expect(root.querySelector("nexa-checkbox")?.getAttribute("data-state")).toBe("checked");
    expect(root.querySelector("nexa-checkbox")?.classList.contains("nexa-checkbox--checked")).toBe(true);
  });

  it("shows indeterminate and resolves it to checked on click", () => {
    const fixture = TestBed.createComponent(PlainHost);
    fixture.componentInstance.checked.set("indeterminate");
    fixture.detectChanges();
    const input = box(fixture.nativeElement);
    expect(input.indeterminate).toBe(true);
    expect(input.getAttribute("aria-checked")).toBe("mixed");

    input.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.checked()).toBe(true);
    expect(input.indeterminate).toBe(false);
    expect(input.checked).toBe(true);
  });

  it("ignores clicks when read-only", () => {
    const fixture = TestBed.createComponent(PlainHost);
    fixture.componentInstance.readOnly.set(true);
    fixture.detectChanges();
    const input = box(fixture.nativeElement);
    input.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.checked()).toBe(false);
    expect(input.checked).toBe(false);
    expect(input.getAttribute("aria-readonly")).toBe("true");
  });

  describe("with reactive forms (ControlValueAccessor)", () => {
    it("syncs both ways", () => {
      const fixture = TestBed.createComponent(FormHost);
      fixture.detectChanges();
      const { control } = fixture.componentInstance;
      const input = box(fixture.nativeElement);

      control.setValue(true);
      fixture.detectChanges();
      expect(input.checked).toBe(true);

      input.click();
      expect(control.value).toBe(false);
    });

    it("shows the error once touched and marks required", () => {
      const fixture = TestBed.createComponent(FormHost);
      fixture.detectChanges();
      const root: HTMLElement = fixture.nativeElement;
      const input = box(root);
      expect(root.querySelector(".nexa-checkbox__required")).not.toBeNull();
      expect(root.querySelector(".nexa-checkbox__error")).toBeNull();

      input.dispatchEvent(new Event("blur"));
      fixture.detectChanges();
      expect(input.getAttribute("aria-invalid")).toBe("true");
      expect(root.querySelector(".nexa-checkbox__error")?.textContent).toContain("Please accept");
    });

    it("follows the control's disabled state", () => {
      const fixture = TestBed.createComponent(FormHost);
      fixture.detectChanges();
      fixture.componentInstance.control.disable();
      fixture.detectChanges();
      expect(box(fixture.nativeElement).disabled).toBe(true);
    });
  });
});
