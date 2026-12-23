import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { NexaInput } from "./input";

@Component({
  imports: [NexaInput],
  template: `
    <nexa-input
      label="Name"
      helperText="Your full name"
      errorText="Required"
      [invalid]="invalid()"
      [clearable]="true"
      [(value)]="value"
      (cleared)="clears = clears + 1"
    >
      <span nexaPrefix>@</span>
    </nexa-input>
  `,
})
class PlainHost {
  readonly value = signal("Ada");
  readonly invalid = signal(false);
  clears = 0;
}

@Component({
  imports: [NexaInput, ReactiveFormsModule],
  template: `<nexa-input label="Email" errorText="Email is required" [formControl]="control" />`,
})
class FormHost {
  readonly control = new FormControl("", { nonNullable: true, validators: [Validators.required] });
}

function query<T extends Element>(root: HTMLElement, selector: string): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`No element for ${selector}`);
  return el;
}

function type(input: HTMLInputElement, text: string) {
  input.value = text;
  input.dispatchEvent(new Event("input"));
}

describe("NexaInput", () => {
  it("links label and helper text and applies core classes", () => {
    const fixture = TestBed.createComponent(PlainHost);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const input = query<HTMLInputElement>(root, "input");
    const label = query<HTMLLabelElement>(root, "label");
    expect(label.htmlFor).toBe(input.id);
    expect(input.getAttribute("aria-describedby")).toBe(query(root, ".nexa-input__helper").id);
    expect([...query(root, "nexa-input").classList].sort()).toEqual([
      "nexa-input",
      "nexa-input--md",
      "nexa-input--outline",
    ]);
    expect(query(root, ".nexa-input__prefix").textContent).toBe("@");
  });

  it("supports [(value)] and the clear button", () => {
    const fixture = TestBed.createComponent(PlainHost);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const input = query<HTMLInputElement>(root, "input");
    expect(input.value).toBe("Ada");

    type(input, "Grace");
    expect(fixture.componentInstance.value()).toBe("Grace");

    query<HTMLButtonElement>(root, ".nexa-input__clear").click();
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toBe("");
    expect(fixture.componentInstance.clears).toBe(1);
    expect(root.querySelector(".nexa-input__clear")).toBeNull();
  });

  it("shows the error text when invalid", () => {
    const fixture = TestBed.createComponent(PlainHost);
    fixture.componentInstance.invalid.set(true);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const input = query<HTMLInputElement>(root, "input");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toBe(query(root, ".nexa-input__error").id);
    expect(root.querySelector(".nexa-input__helper")).toBeNull();
  });

  it("clears on Escape", () => {
    const fixture = TestBed.createComponent(PlainHost);
    fixture.detectChanges();
    const input = query<HTMLInputElement>(fixture.nativeElement, "input");
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(fixture.componentInstance.value()).toBe("");
  });

  describe("with reactive forms (ControlValueAccessor)", () => {
    it("syncs values both ways", () => {
      const fixture = TestBed.createComponent(FormHost);
      fixture.detectChanges();
      const { control } = fixture.componentInstance;
      const input = query<HTMLInputElement>(fixture.nativeElement, "input");

      control.setValue("a@b.c");
      fixture.detectChanges();
      expect(input.value).toBe("a@b.c");

      type(input, "x@y.z");
      expect(control.value).toBe("x@y.z");
    });

    it("shows required marker and turns invalid once touched", () => {
      const fixture = TestBed.createComponent(FormHost);
      fixture.detectChanges();
      const root: HTMLElement = fixture.nativeElement;
      const input = query<HTMLInputElement>(root, "input");
      expect(root.querySelector(".nexa-input__required")).not.toBeNull();
      expect(input.required).toBe(true);
      expect(input.getAttribute("aria-invalid")).toBeNull();

      input.dispatchEvent(new Event("blur"));
      fixture.detectChanges();
      expect(fixture.componentInstance.control.touched).toBe(true);
      expect(input.getAttribute("aria-invalid")).toBe("true");
      expect(query(root, ".nexa-input__error").textContent).toContain("Email is required");
    });

    it("follows the control's disabled state", () => {
      const fixture = TestBed.createComponent(FormHost);
      fixture.detectChanges();
      fixture.componentInstance.control.disable();
      fixture.detectChanges();
      expect(query<HTMLInputElement>(fixture.nativeElement, "input").disabled).toBe(true);
    });
  });
});
