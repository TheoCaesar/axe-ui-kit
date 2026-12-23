import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { NEXA_RADIO } from "./radio";

@Component({
  imports: [NEXA_RADIO],
  template: `
    <nexa-radio-group
      label="Plan"
      name="plan"
      helperText="You can switch later"
      [(value)]="value"
      [readOnly]="readOnly()"
    >
      <nexa-radio value="free">Free</nexa-radio>
      <nexa-radio value="pro" description="For teams">Pro</nexa-radio>
      <nexa-radio value="enterprise" disabled>Enterprise</nexa-radio>
    </nexa-radio-group>
  `,
})
class PlainHost {
  readonly value = signal<string | null>("free");
  readonly readOnly = signal(false);
}

@Component({
  imports: [NEXA_RADIO, ReactiveFormsModule],
  template: `
    <nexa-radio-group label="Plan" [formControl]="control" errorText="Pick a plan">
      <nexa-radio value="free">Free</nexa-radio>
      <nexa-radio value="pro">Pro</nexa-radio>
    </nexa-radio-group>
  `,
})
class FormHost {
  readonly control = new FormControl<string | null>(null, { validators: [Validators.required] });
}

function radios(root: HTMLElement): HTMLInputElement[] {
  return Array.from(root.querySelectorAll<HTMLInputElement>("input[type=radio]"));
}

describe("NexaRadioGroup", () => {
  it("renders a labelled radiogroup of native radios", () => {
    const fixture = TestBed.createComponent(PlainHost);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const group = root.querySelector("nexa-radio-group");
    expect(group?.getAttribute("role")).toBe("radiogroup");
    expect(group?.getAttribute("aria-labelledby")).toBe(root.querySelector(".nexa-radio-group__label")?.id);
    expect(group?.getAttribute("aria-describedby")).toBe(root.querySelector(".nexa-radio-group__helper")?.id);
    const [free, pro, enterprise] = radios(root);
    expect(radios(root).map((r) => r.name)).toEqual(["plan", "plan", "plan"]);
    expect(free?.checked).toBe(true);
    expect(pro?.getAttribute("aria-describedby")).toBe(root.querySelector(".nexa-radio__description")?.id);
    expect(enterprise?.disabled).toBe(true);
  });

  it("selects through [(value)]", () => {
    const fixture = TestBed.createComponent(PlainHost);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    radios(root)[1]?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toBe("pro");
    expect(root.querySelectorAll("nexa-radio")[1]?.classList.contains("nexa-radio--checked")).toBe(true);

    fixture.componentInstance.value.set("free");
    fixture.detectChanges();
    expect(radios(root)[0]?.checked).toBe(true);
  });

  it("does not change when read-only", () => {
    const fixture = TestBed.createComponent(PlainHost);
    fixture.componentInstance.readOnly.set(true);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    radios(root)[1]?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toBe("free");
    expect(radios(root)[1]?.checked).toBe(false);

    const keyDown = new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true });
    radios(root)[0]?.dispatchEvent(keyDown);
    expect(keyDown.defaultPrevented).toBe(true);
  });

  describe("with reactive forms (ControlValueAccessor)", () => {
    it("syncs both ways, shows the error once touched and follows disabled", () => {
      const fixture = TestBed.createComponent(FormHost);
      fixture.detectChanges();
      const root: HTMLElement = fixture.nativeElement;
      const { control } = fixture.componentInstance;
      expect(root.querySelector(".nexa-radio-group__required")).not.toBeNull();

      control.setValue("pro");
      fixture.detectChanges();
      expect(radios(root)[1]?.checked).toBe(true);

      radios(root)[0]?.click();
      expect(control.value).toBe("free");

      control.setValue(null);
      control.markAsTouched();
      fixture.detectChanges();
      expect(root.querySelector("nexa-radio-group")?.getAttribute("aria-invalid")).toBe("true");
      expect(root.querySelector(".nexa-radio-group__error")?.textContent).toContain("Pick a plan");

      control.disable();
      fixture.detectChanges();
      expect(radios(root).every((r) => r.disabled)).toBe(true);
    });
  });
});
