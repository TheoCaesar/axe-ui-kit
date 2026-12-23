import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { NexaCodeInput } from "./code-input";

@Component({
  imports: [NexaCodeInput, ReactiveFormsModule],
  template: `
    <nexa-code-input
      label="Code"
      length="4"
      [mask]="mask()"
      [formControl]="code"
      (completed)="done.push($event)"
    />
  `,
})
class Host {
  readonly code = new FormControl("");
  readonly mask = signal(false);
  readonly done: string[] = [];
}

describe("NexaCodeInput", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("fills the boxes, refuses letters and tells when it is complete", async () => {
    const fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const { code, done, mask } = fixture.componentInstance;
    const field = root.querySelector("input")!;
    const slots = () => [...root.querySelectorAll(".nexa-code-input__slot")];
    const texts = () => slots().map((slot) => slot.textContent!.trim());
    const active = () => slots().findIndex((slot) => slot.hasAttribute("data-active"));
    const type = async (value: string, data: string | null = null) => {
      field.value = value;
      field.dispatchEvent(new InputEvent("input", { data, inputType: "insertText", bubbles: true }));
      await fixture.whenStable();
    };

    expect(field.getAttribute("autocomplete")).toBe("one-time-code");
    field.focus();
    await fixture.whenStable();
    expect(active()).toBe(0);
    await type("12", "2");
    expect(texts()).toEqual(["1", "2", "", ""]);
    expect(active()).toBe(2);
    await type("12a", "a");
    expect(field.value).toBe("12");
    expect(code.value).toBe("12");
    await type("12-34");
    expect(code.value).toBe("1234");
    expect(done).toEqual(["1234"]);
    field.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true, cancelable: true }));
    await fixture.whenStable();
    expect(active()).toBe(0);
    expect([field.selectionStart, field.selectionEnd]).toEqual([0, 1]);
    mask.set(true);
    await fixture.whenStable();
    expect(texts()).toEqual(["•", "•", "•", "•"]);
    field.blur();
    await fixture.whenStable();
    expect(active()).toBe(-1);
    expect(code.touched).toBe(true);
  });
});
