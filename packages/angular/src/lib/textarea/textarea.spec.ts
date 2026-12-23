import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { NexaTextarea } from "./textarea";

@Component({
  imports: [NexaTextarea],
  template: `<nexa-textarea
    label="Bio"
    helperText="Tell us about you"
    [(value)]="value"
    [maxLength]="100"
    showCount
    [autoResize]="autoResize()"
    [rows]="2"
  />`,
})
class PlainHost {
  readonly value = signal("Hi");
  readonly autoResize = signal(false);
}

@Component({
  imports: [NexaTextarea, ReactiveFormsModule],
  template: `<nexa-textarea label="Bio" [formControl]="control" errorText="Required" />`,
})
class FormHost {
  readonly control = new FormControl("", { nonNullable: true, validators: [Validators.required] });
}

function field(root: HTMLElement): HTMLTextAreaElement {
  const el = root.querySelector("textarea");
  if (!el) throw new Error("no textarea");
  return el;
}

describe("NexaTextarea", () => {
  it("renders a labelled textarea with helper text and counter", () => {
    const fixture = TestBed.createComponent(PlainHost);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const textarea = field(root);
    expect(root.querySelector("label")?.getAttribute("for")).toBe(textarea.id);
    expect(textarea.rows).toBe(2);
    expect(textarea.value).toBe("Hi");
    expect(root.querySelector(".nexa-textarea__count")?.textContent).toBe("2 / 100");
    expect(textarea.getAttribute("aria-describedby")).toBe(
      `${root.querySelector(".nexa-textarea__helper")?.id} ${root.querySelector(".nexa-textarea__count")?.id}`,
    );
  });

  it("updates [(value)] while typing", () => {
    const fixture = TestBed.createComponent(PlainHost);
    fixture.detectChanges();
    const textarea = field(fixture.nativeElement);
    textarea.value = "Hello there";
    textarea.dispatchEvent(new Event("input"));
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toBe("Hello there");
  });

  it("sets an inline height when auto-resizing", () => {
    const fixture = TestBed.createComponent(PlainHost);
    fixture.componentInstance.autoResize.set(true);
    fixture.detectChanges();
    // jsdom has no layout (scrollHeight 0), so this is the minimum: 2 rows × 1.5 × 16px.
    expect(field(fixture.nativeElement).style.height).toBe("48px");
  });

  describe("with reactive forms (ControlValueAccessor)", () => {
    it("syncs both ways, shows the error once touched and follows disabled", () => {
      const fixture = TestBed.createComponent(FormHost);
      fixture.detectChanges();
      const root: HTMLElement = fixture.nativeElement;
      const { control } = fixture.componentInstance;
      const textarea = field(root);
      expect(root.querySelector(".nexa-textarea__required")).not.toBeNull();

      control.setValue("from the form");
      fixture.detectChanges();
      expect(textarea.value).toBe("from the form");

      textarea.value = "";
      textarea.dispatchEvent(new Event("input"));
      textarea.dispatchEvent(new Event("blur"));
      fixture.detectChanges();
      expect(control.value).toBe("");
      expect(textarea.getAttribute("aria-invalid")).toBe("true");
      expect(root.querySelector(".nexa-textarea__error")?.textContent).toContain("Required");

      control.disable();
      fixture.detectChanges();
      expect(textarea.disabled).toBe(true);
    });
  });
});
