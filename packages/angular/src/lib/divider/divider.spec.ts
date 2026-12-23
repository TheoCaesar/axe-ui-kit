import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NexaDivider, NexaDividerLabel } from "./divider";

@Component({
  imports: [NexaDivider, NexaDividerLabel],
  template: `
    <nexa-divider orientation="vertical" />
    <nexa-divider label="or" />
    <nexa-divider><b nexaDividerLabel>★</b></nexa-divider>
    <nexa-divider decorative />
  `,
})
class Host {}

describe("NexaDivider", () => {
  it("is a separator unless it has a label or is decorative", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const [line, text, custom, decorative] = Array.from(root.querySelectorAll("nexa-divider"));
    expect(line?.getAttribute("role")).toBe("separator");
    expect(line?.getAttribute("aria-orientation")).toBe("vertical");
    expect(line?.childElementCount).toBe(0);
    expect(text?.getAttribute("role")).toBeNull();
    expect(text?.querySelector(".nexa-divider__label")?.textContent).toBe("or");
    expect(text?.classList.contains("nexa-divider--labelled")).toBe(true);
    expect(custom?.querySelector(".nexa-divider__label b")).not.toBeNull();
    expect(decorative?.getAttribute("role")).toBe("none");
  });
});
