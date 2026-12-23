import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { NEXA_TOGGLE_GROUP } from "./toggle-group";

@Component({
  imports: [NEXA_TOGGLE_GROUP, ReactiveFormsModule],
  template: `
    <button nexaToggle class="mute" [(pressed)]="muted">Mute</button>
    <nexa-toggle-group class="align" aria-label="Align" [allowEmpty]="false" [(value)]="align">
      <button nexaToggleItem value="left">Left</button>
      <button nexaToggleItem value="center" disabled>Center</button>
      <button nexaToggleItem value="right">Right</button>
    </nexa-toggle-group>
    <nexa-toggle-group class="style" aria-label="Style" selection="multiple" [formControl]="style">
      <button nexaToggleItem value="b">Bold</button>
      <button nexaToggleItem value="i">Italic</button>
    </nexa-toggle-group>
  `,
})
class Host {
  readonly muted = signal(false);
  readonly align = signal<readonly string[]>(["left"]);
  readonly style = new FormControl<readonly string[]>(["b"]);
}

describe("NexaToggleGroup", () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const buttons = (selector: string) => [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>(`${selector} button`),
    ];
    return { fixture, host: fixture.componentInstance, buttons };
  }
  afterEach(() => (document.body.innerHTML = ""));

  it("has a toggle of its own", async () => {
    const { fixture, host } = await setup();
    const mute = fixture.nativeElement.querySelector(".mute") as HTMLButtonElement;
    mute.click();
    await fixture.whenStable();
    expect(host.muted()).toBe(true);
    expect(mute.getAttribute("aria-pressed")).toBe("true");
    expect(mute.classList).toContain("mute");
  });

  it("acts as radio buttons when one must be on", async () => {
    const { fixture, host, buttons } = await setup();
    const [left, center, right] = buttons(".align");
    expect(left!.getAttribute("role")).toBe("radio");
    expect(center!.disabled).toBe(true);
    expect([left!.tabIndex, right!.tabIndex]).toEqual([0, -1]);
    left!.focus();
    left!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }));
    await fixture.whenStable();
    expect(document.activeElement).toBe(right);
    expect(host.align()).toEqual(["right"]);
    expect(right!.getAttribute("aria-checked")).toBe("true");
  });

  it("works with forms", async () => {
    const { fixture, host, buttons } = await setup();
    const [bold, italic] = buttons(".style");
    expect(bold!.getAttribute("aria-pressed")).toBe("true");
    italic!.click();
    expect(host.style.value).toEqual(["b", "i"]);
    host.style.disable();
    await fixture.whenStable();
    expect(bold!.disabled).toBe(true);
  });
});
