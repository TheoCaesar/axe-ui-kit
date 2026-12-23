import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NEXA_ACCORDION } from "./accordion";

@Component({
  imports: [NEXA_ACCORDION],
  template: `
    <nexa-accordion
      [(value)]="open"
      [multiple]="multiple()"
      [collapsible]="collapsible()"
      headingLevel="2"
      variant="contained"
    >
      <nexa-accordion-item value="a" heading="One" description="First">A</nexa-accordion-item>
      <nexa-accordion-item value="b" heading="Two" disabled>B</nexa-accordion-item>
      <nexa-accordion-item value="c"><b nexaAccordionHeading>Three</b>C</nexa-accordion-item>
    </nexa-accordion>
  `,
})
class Host {
  readonly open = signal<readonly string[]>(["a"]);
  readonly multiple = signal(false);
  readonly collapsible = signal(true);
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const root: HTMLElement = fixture.nativeElement;
  const triggers = [...root.querySelectorAll<HTMLButtonElement>(".nexa-accordion__trigger")];
  const click = async (index: number) => {
    triggers[index]!.click();
    await fixture.whenStable();
  };
  return { fixture, host: fixture.componentInstance, root, triggers, click };
}

describe("NexaAccordion", () => {
  it("opens one item at a time, with ARIA wiring", async () => {
    const { host, root, triggers, click } = await setup();
    const panel = root.querySelector(`#${triggers[0]!.getAttribute("aria-controls")}`)!;
    expect(panel.getAttribute("aria-labelledby")).toBe(triggers[0]!.id);
    expect(panel.hasAttribute("inert")).toBe(false);
    expect(root.querySelector("[role=heading]")!.getAttribute("aria-level")).toBe("2");
    expect(triggers[2]!.textContent).toContain("Three");
    await click(2);
    expect(host.open()).toEqual(["c"]);
    expect(panel.hasAttribute("inert")).toBe(true);
    await click(1);
    expect(host.open()).toEqual(["c"]);
  });

  it("supports multiple and non-collapsible", async () => {
    const { fixture, host, triggers, click } = await setup();
    host.multiple.set(true);
    host.collapsible.set(false);
    await fixture.whenStable();
    await click(2);
    expect(host.open()).toEqual(["a", "c"]);
    await click(0);
    await click(2);
    expect(host.open()).toEqual(["c"]);
    expect(triggers[2]!.getAttribute("aria-disabled")).toBe("true");
  });

  it("moves focus with the arrow keys", async () => {
    const { triggers } = await setup();
    triggers[0]!.focus();
    triggers[0]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(document.activeElement).toBe(triggers[2]);
  });
});
