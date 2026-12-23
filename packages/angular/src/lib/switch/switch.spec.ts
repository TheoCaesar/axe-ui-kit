import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { NexaSwitch } from "./switch";

@Component({
  imports: [NexaSwitch],
  template: `<nexa-switch
    [(checked)]="checked"
    [readOnly]="readOnly()"
    [loading]="loading()"
    helperText="Optional"
    >Wi-Fi</nexa-switch
  >`,
})
class PlainHost {
  readonly checked = signal(false);
  readonly readOnly = signal(false);
  readonly loading = signal(false);
}

@Component({
  imports: [NexaSwitch, ReactiveFormsModule],
  template: `<nexa-switch [formControl]="control" errorText="Please accept">Terms</nexa-switch>`,
})
class FormHost {
  readonly control = new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] });
}

function sw(root: HTMLElement): HTMLInputElement {
  const el = root.querySelector<HTMLInputElement>('input[role="switch"]');
  if (!el) throw new Error("no switch");
  return el;
}

describe("NexaSwitch", () => {
  it("toggles through [(checked)] by click and Enter", () => {
    const fixture = TestBed.createComponent(PlainHost);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const input = sw(root);
    expect(input.getAttribute("aria-checked")).toBe("false");
    expect(input.getAttribute("aria-describedby")).toBe(root.querySelector(".nexa-switch__helper")?.id);

    input.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.checked()).toBe(true);
    expect(input.getAttribute("aria-checked")).toBe("true");
    expect(root.querySelector("nexa-switch")?.getAttribute("data-state")).toBe("checked");

    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
    fixture.detectChanges();
    expect(fixture.componentInstance.checked()).toBe(false);
  });

  it("ignores input when read-only or loading", () => {
    const fixture = TestBed.createComponent(PlainHost);
    fixture.componentInstance.readOnly.set(true);
    fixture.detectChanges();
    const input = sw(fixture.nativeElement);
    input.click();
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
    fixture.detectChanges();
    expect(fixture.componentInstance.checked()).toBe(false);
    expect(input.checked).toBe(false);

    fixture.componentInstance.readOnly.set(false);
    fixture.componentInstance.loading.set(true);
    fixture.detectChanges();
    input.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.checked()).toBe(false);
    expect(input.getAttribute("aria-busy")).toBe("true");
  });

  describe("with reactive forms (ControlValueAccessor)", () => {
    it("syncs both ways", () => {
      const fixture = TestBed.createComponent(FormHost);
      fixture.detectChanges();
      const { control } = fixture.componentInstance;
      const input = sw(fixture.nativeElement);

      control.setValue(true);
      fixture.detectChanges();
      expect(input.checked).toBe(true);

      input.click();
      expect(control.value).toBe(false);
    });

    it("shows the error once touched, marks required and follows disabled", () => {
      const fixture = TestBed.createComponent(FormHost);
      fixture.detectChanges();
      const root: HTMLElement = fixture.nativeElement;
      const input = sw(root);
      expect(root.querySelector(".nexa-switch__required")).not.toBeNull();

      input.dispatchEvent(new Event("blur"));
      fixture.detectChanges();
      expect(input.getAttribute("aria-invalid")).toBe("true");
      expect(root.querySelector(".nexa-switch__error")?.textContent).toContain("Please accept");

      fixture.componentInstance.control.disable();
      fixture.detectChanges();
      expect(input.disabled).toBe(true);
    });
  });
});
