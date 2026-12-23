import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NexaButton } from "../button/button";
import { NEXA_BUTTON_GROUP } from "./button-group";

@Component({
  imports: [NexaButton, NEXA_BUTTON_GROUP],
  template: `
    <nexa-button-group aria-label="File" variant="secondary" size="sm" [disabled]="disabled()">
      <button nexaButton>Save</button>
      <span nexaButtonGroupText>or</span>
      <button nexaButton variant="danger">Delete</button>
    </nexa-button-group>
  `,
})
class Host {
  readonly disabled = signal(false);
}

describe("NexaButtonGroup", () => {
  it("gives its look to the buttons, unless they choose their own", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const group = root.querySelector("nexa-button-group")!;
    const [save, remove] = root.querySelectorAll("button");
    expect(group.getAttribute("role")).toBe("group");
    expect(group.classList).toContain("nexa-button-group--attached");
    expect(save!.classList).toContain("nexa-button--secondary");
    expect(save!.classList).toContain("nexa-button--sm");
    expect(remove!.classList).toContain("nexa-button--danger");
    expect(save!.disabled).toBe(false);

    fixture.componentInstance.disabled.set(true);
    await fixture.whenStable();
    expect(save!.disabled && remove!.disabled).toBe(true);
  });
});
