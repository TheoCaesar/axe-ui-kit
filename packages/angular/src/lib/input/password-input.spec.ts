import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { getDefaultPasswordRules, passwordRules } from "@nexa-ui/core";
import { NexaPasswordInput, passwordRulesValidator } from "./password-input";

@Component({
  imports: [NexaPasswordInput],
  template: `<nexa-password-input
    label="New password"
    rules
    showStrength
    [(value)]="value"
    [(visible)]="visible"
  />`,
})
class PlainHost {
  readonly value = signal("");
  readonly visible = signal(false);
}

const rules = getDefaultPasswordRules();

@Component({
  imports: [NexaPasswordInput, ReactiveFormsModule],
  template: `<nexa-password-input
    label="Password"
    errorText="Meet every requirement"
    [rules]="rules"
    [formControl]="control"
  />`,
})
class FormHost {
  readonly rules = rules;
  readonly control = new FormControl("", {
    nonNullable: true,
    validators: [Validators.required, passwordRulesValidator(rules)],
  });
}

@Component({
  imports: [NexaPasswordInput],
  template: `<nexa-password-input label="Password" [rules]="rules" [value]="sample" />`,
})
class CustomRulesHost {
  // Made up. Not written in the field itself, because secret scanners flag that.
  readonly sample = "ada-lovelace";
  readonly rules = [
    passwordRules.minLength(12),
    passwordRules.custom("no-name", "Does not contain your name", (v) => !v.includes("ada")),
  ];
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

describe("NexaPasswordInput", () => {
  it("toggles visibility with an accessible toggle button", () => {
    const fixture = TestBed.createComponent(PlainHost);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const input = query<HTMLInputElement>(root, "input");
    const toggle = query<HTMLButtonElement>(root, ".nexa-password__toggle");
    expect(input.type).toBe("password");
    expect(input.getAttribute("autocomplete")).toBe("new-password");
    expect(input.getAttribute("spellcheck")).toBe("false");
    expect(toggle.getAttribute("aria-label")).toBe("Show password");
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    expect(toggle.getAttribute("aria-controls")).toBe(input.id);

    toggle.click();
    fixture.detectChanges();
    expect(input.type).toBe("text");
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    expect(fixture.componentInstance.visible()).toBe(true);
  });

  it("updates the checklist, live summary and meter while typing", () => {
    const fixture = TestBed.createComponent(PlainHost);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const input = query<HTMLInputElement>(root, "input");
    const list = query<HTMLUListElement>(root, ".nexa-password__rules");
    const live = query(root, "[aria-live='polite']");
    expect(input.getAttribute("aria-describedby")).toBe(list.id);
    expect(list.getAttribute("aria-label")).toBe("Password must contain:");
    expect(list.querySelectorAll("li")).toHaveLength(5);
    expect(live.textContent).toBe("");

    type(input, "abc");
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toBe("abc");
    expect(live.textContent).toBe("1 of 5 requirements met");
    expect(root.querySelectorAll(".nexa-password__rule--met")).toHaveLength(1);
    expect(query(root, ".nexa-password__rule--met").textContent).toContain("A lowercase letter: met");

    type(input, "abcdefgH1!");
    fixture.detectChanges();
    expect(live.textContent).toBe("All requirements met");
    const meter = query(root, "[role='meter']");
    expect(meter.getAttribute("aria-valuenow")).toBe("3");
    expect(meter.getAttribute("aria-valuetext")).toBe("Good");
    expect(meter.querySelectorAll("[data-filled]")).toHaveLength(3);
  });

  it("supports custom rules", () => {
    const fixture = TestBed.createComponent(CustomRulesHost);
    fixture.detectChanges();
    const items = (fixture.nativeElement as HTMLElement).querySelectorAll("li");
    expect(items[0]?.classList).toContain("nexa-password__rule--met");
    expect(items[1]?.classList).not.toContain("nexa-password__rule--met");
  });

  it("works with reactive forms and the rules validator", () => {
    const fixture = TestBed.createComponent(FormHost);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const input = query<HTMLInputElement>(root, "input");
    const control = fixture.componentInstance.control;

    type(input, "abc");
    fixture.detectChanges();
    expect(control.value).toBe("abc");
    expect(control.errors?.["passwordRules"].unmet).toEqual(["min-length", "uppercase", "number", "symbol"]);
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(query(root, ".nexa-input__error").textContent).toContain("Meet every requirement");

    type(input, "abcdefgH1!");
    fixture.detectChanges();
    expect(control.valid).toBe(true);

    control.disable();
    fixture.detectChanges();
    expect(input.disabled).toBe(true);
    expect(query<HTMLButtonElement>(root, ".nexa-password__toggle").disabled).toBe(true);
  });
});
