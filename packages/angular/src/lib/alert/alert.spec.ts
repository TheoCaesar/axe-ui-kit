import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import type { AlertStatus } from "@nexa-ui/core";
import { NEXA_ALERT } from "./alert";

@Component({
  imports: [NEXA_ALERT],
  template: `
    <nexa-alert [status]="status()" alertTitle="Saved" closable [(open)]="open">
      Your changes are live.
      <button nexaAlertAction>Undo</button>
    </nexa-alert>
    <nexa-alert alertRole="none" hideIcon>Static</nexa-alert>
    <nexa-alert><span nexaAlertIcon class="custom"></span>Custom icon</nexa-alert>
  `,
})
class Host {
  readonly status = signal<AlertStatus>("success");
  readonly open = signal(true);
}

describe("NexaAlert", () => {
  function alerts(root: HTMLElement) {
    return Array.from(root.querySelectorAll<HTMLElement>("nexa-alert"));
  }

  it("renders title, message, icon and action with a status role", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const [first] = alerts(fixture.nativeElement);
    expect(first?.getAttribute("role")).toBe("status");
    expect(first?.getAttribute("data-status")).toBe("success");
    expect(first?.classList.contains("nexa-alert--success")).toBe(true);
    expect(first?.querySelector(".nexa-alert__title")?.textContent).toBe("Saved");
    expect(first?.querySelector(".nexa-alert__description")?.textContent).toContain("Your changes are live.");
    expect(first?.querySelector(".nexa-alert__actions button")?.textContent).toBe("Undo");
    expect(first?.querySelector(".nexa-alert__icon svg path")?.getAttribute("d")).toMatch(/^M/);
  });

  it("becomes assertive for errors", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.status.set("danger");
    fixture.detectChanges();
    expect(alerts(fixture.nativeElement)[0]?.getAttribute("role")).toBe("alert");
  });

  it("closes through [(open)]", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const [first] = alerts(fixture.nativeElement);
    first?.querySelector<HTMLButtonElement>("button.nexa-alert__close")?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.open()).toBe(false);
    expect(first?.hidden).toBe(true);
  });

  it("supports no role, no icon and custom icons", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const [, plain, custom] = alerts(fixture.nativeElement);
    expect(plain?.getAttribute("role")).toBeNull();
    expect(plain?.querySelector(".nexa-alert__icon")).toBeNull();
    expect(custom?.querySelector(".nexa-alert__icon .custom")).not.toBeNull();
    expect(custom?.querySelector(".nexa-alert__icon svg")).toBeNull();
  });
});
