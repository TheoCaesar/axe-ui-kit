import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { AXE_RADIO } from "./radio";

@Component({
  imports: [AXE_RADIO],
  template: `
    <axe-radio-group
      label="Plan"
      name="plan"
      helperText="You can switch later"
      [(value)]="value"
      [readOnly]="readOnly()"
    >
      <axe-radio value="free">Free</axe-radio>
      <axe-radio value="pro" description="For teams">Pro</axe-radio>
      <axe-radio value="enterprise" disabled>Enterprise</axe-radio>
    </axe-radio-group>
  `,
})
class PlainHost {
  readonly value = signal<string | null>("free");
  readonly readOnly = signal(false);
}

@Component({
  imports: [AXE_RADIO, ReactiveFormsModule],
  template: `
    <axe-radio-group label="Plan" [formControl]="control" errorText="Pick a plan">
      <axe-radio value="free">Free</axe-radio>
      <axe-radio value="pro">Pro</axe-radio>
    </axe-radio-group>
  `,
})
class FormHost {
  readonly control = new FormControl<string | null>(null, { validators: [Validators.required] });
}

function radios(root: HTMLElement): HTMLInputElement[] {
  return Array.from(root.querySelectorAll<HTMLInputElement>("input[type=radio]"));
}

describe("AxeRadioGroup", () => {
  it("renders a labelled radiogroup of native radios", () => {
    const fixture = TestBed.createComponent(PlainHost);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const group = root.querySelector("axe-radio-group");
    expect(group?.getAttribute("role")).toBe("radiogroup");
    expect(group?.getAttribute("aria-labelledby")).toBe(root.querySelector(".axe-radio-group__label")?.id);
    expect(group?.getAttribute("aria-describedby")).toBe(root.querySelector(".axe-radio-group__helper")?.id);
    const [free, pro, enterprise] = radios(root);
    expect(radios(root).map((r) => r.name)).toEqual(["plan", "plan", "plan"]);
    expect(free?.checked).toBe(true);
    expect(pro?.getAttribute("aria-describedby")).toBe(root.querySelector(".axe-radio__description")?.id);
    expect(enterprise?.disabled).toBe(true);
  });

  it("selects through [(value)]", () => {
    const fixture = TestBed.createComponent(PlainHost);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    radios(root)[1]?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toBe("pro");
    expect(root.querySelectorAll("axe-radio")[1]?.classList.contains("axe-radio--checked")).toBe(true);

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
      expect(root.querySelector(".axe-radio-group__required")).not.toBeNull();

      control.setValue("pro");
      fixture.detectChanges();
      expect(radios(root)[1]?.checked).toBe(true);

      radios(root)[0]?.click();
      expect(control.value).toBe("free");

      control.setValue(null);
      control.markAsTouched();
      fixture.detectChanges();
      expect(root.querySelector("axe-radio-group")?.getAttribute("aria-invalid")).toBe("true");
      expect(root.querySelector(".axe-radio-group__error")?.textContent).toContain("Pick a plan");

      control.disable();
      fixture.detectChanges();
      expect(radios(root).every((r) => r.disabled)).toBe(true);
    });
  });
});
