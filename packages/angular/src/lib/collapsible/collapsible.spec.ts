import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NEXA_COLLAPSIBLE } from "./collapsible";

@Component({
  imports: [NEXA_COLLAPSIBLE],
  template: `<nexa-collapsible label="Show" openLabel="Hide" variant="subtle" bordered [(open)]="open"
    ><button>Inside</button></nexa-collapsible
  >`,
})
class Host {
  readonly open = signal(false);
}

it("NexaCollapsible opens and closes, and its panel can't be reached while closed", async () => {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const root: HTMLElement = fixture.nativeElement;
  const trigger = root.querySelector<HTMLButtonElement>(".nexa-collapsible__trigger")!;
  const panel = root.querySelector(".nexa-collapsible__panel")!;
  expect(root.firstElementChild!.classList).toContain("nexa-collapsible--bordered");
  expect(root.querySelector(".nexa-collapsible__icon")!.childNodes).toHaveLength(0);
  expect(panel.hasAttribute("inert")).toBe(true);
  expect(trigger.textContent.trim()).toBe("Show");
  trigger.click();
  await fixture.whenStable();
  expect(fixture.componentInstance.open()).toBe(true);
  expect(trigger.textContent.trim()).toBe("Hide");
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  expect(trigger.getAttribute("aria-controls")).toBe(panel.id);
  expect(panel.hasAttribute("inert")).toBe(false);
});
