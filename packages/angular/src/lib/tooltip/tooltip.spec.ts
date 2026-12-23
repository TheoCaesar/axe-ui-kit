import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { resetHoverGroup, type TooltipRelationship } from "@nexa-ui/core";
import { NexaTooltip } from "./tooltip";

@Component({
  imports: [NexaTooltip],
  template: `
    <button
      [nexaTooltip]="text()"
      [tooltipRelationship]="relationship()"
      tooltipOpenDelay="0"
      tooltipCloseDelay="0"
      aria-describedby="hint"
    >
      ×
    </button>
    <button [nexaTooltip]="rich" tooltipOpenDelay="0">Rich</button>
    <ng-template #rich
      >Some <b>{{ word() }}</b></ng-template
    >
  `,
})
class Host {
  readonly text = signal("Delete");
  readonly word = signal("bold");
  readonly relationship = signal<TooltipRelationship>("description");
}

async function setup() {
  resetHoverGroup();
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const [button, rich] = fixture.nativeElement.querySelectorAll("button") as NodeListOf<HTMLButtonElement>;
  const send = async (el: Element, type: string) => {
    el.dispatchEvent(new PointerEvent(type, { pointerType: "mouse" }));
    await fixture.whenStable();
  };
  return { fixture, button: button!, rich: rich!, send };
}
const tip = () => document.querySelector<HTMLElement>("[role=tooltip]");

describe("NexaTooltip", () => {
  it("shows on hover in <body>, describes the trigger, and cleans up after itself", async () => {
    const { button, send } = await setup();
    await send(button, "pointerenter");
    expect(tip()?.textContent).toBe("Delete");
    expect(tip()?.parentElement).toBe(document.body);
    expect(button.getAttribute("aria-describedby")).toBe(`hint ${tip()!.id}`);
    await send(button, "pointerleave");
    expect(tip()).toBeNull();
    expect(button.getAttribute("aria-describedby")).toBe("hint");
  });

  it("closes on Escape (which a dialog then ignores) and on press", async () => {
    const { fixture, button, send } = await setup();
    await send(button, "pointerenter");
    const escape = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
    button.dispatchEvent(escape);
    await fixture.whenStable();
    expect(escape.defaultPrevented).toBe(true);
    expect(tip()).toBeNull();
    await send(button, "pointerenter");
    await send(button, "pointerdown");
    expect(tip()).toBeNull();
  });

  it("can name an icon button, also while closed", async () => {
    const { fixture, button } = await setup();
    fixture.componentInstance.relationship.set("label");
    await fixture.whenStable();
    expect(button.getAttribute("aria-label")).toBe("Delete");
  });

  it("shows a template, and disappears with its host", async () => {
    const { fixture, rich, send } = await setup();
    await send(rich, "pointerenter");
    expect(tip()?.innerHTML).toContain("<b>bold</b>");
    fixture.destroy();
    expect(tip()).toBeNull();
  });
});
