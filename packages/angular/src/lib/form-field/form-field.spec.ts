import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { NEXA_FORM_FIELD } from "./form-field";

@Component({
  imports: [...NEXA_FORM_FIELD, ReactiveFormsModule],
  template: `
    <nexa-form-field
      label="Email"
      helperText="For your receipt"
      [errorTexts]="{ required: 'Fill in your email', email: 'This is not an email address' }"
    >
      <input nexaFormFieldControl type="email" [formControl]="email" />
    </nexa-form-field>
  `,
})
class FormHost {
  readonly email = new FormControl("", [Validators.required, Validators.email]);
}

@Component({
  imports: [...NEXA_FORM_FIELD],
  template: `
    <nexa-form-field label="Country" optionalText="(optional)" errorText="Wrong" [invalid]="invalid()">
      <select nexaFormFieldControl id="mine"></select>
    </nexa-form-field>
    <nexa-form-field label="Birthday" group helperText="Day and month">
      <input aria-label="Day" />
    </nexa-form-field>
  `,
})
class PlainHost {
  readonly invalid = signal(false);
}

describe("NexaFormField", () => {
  it("follows a form control and picks the right text", async () => {
    const fixture = TestBed.createComponent(FormHost);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const input = root.querySelector("input")!;
    const text = () => root.querySelector(`[id="${input.getAttribute("aria-describedby")}"]`)!.textContent;
    const { email } = fixture.componentInstance;
    const refresh = () => fixture.whenStable();

    expect(root.querySelector("label")!.htmlFor).toBe(input.id);
    expect(input.required).toBe(true);
    expect(text()).toBe("For your receipt");
    input.dispatchEvent(new Event("blur"));
    await refresh();
    expect(text()).toBe("Fill in your email");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    email.setValue("nope");
    await refresh();
    expect(text()).toBe("This is not an email address");
    email.setValue("a@b.nl");
    await refresh();
    expect(text()).toBe("For your receipt");
    email.disable();
    await refresh();
    expect(input.disabled).toBe(true);
    expect(root.querySelector(".nexa-form-field--disabled")).toBeTruthy();
    email.enable();
    await refresh();
    expect(input.disabled).toBe(false);
  });

  it("works without forms, and with a group", async () => {
    const fixture = TestBed.createComponent(PlainHost);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const label = root.querySelector("label")!;
    expect(label.htmlFor).toBe("mine");
    expect(label.textContent!.replace(/\s+/g, " ").trim()).toBe("Country (optional)");
    fixture.componentInstance.invalid.set(true);
    await fixture.whenStable();
    expect(root.querySelector(".nexa-form-field__error")!.textContent).toBe("Wrong");
    const group = root.querySelector("[role=group]")!;
    expect(root.querySelector(`[id="${group.getAttribute("aria-labelledby")}"]`)!.textContent!.trim()).toBe(
      "Birthday",
    );
  });
});
