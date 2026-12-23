import { Component, inject } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NexaToast, NexaToaster } from "./toast";

@Component({ imports: [NexaToaster], template: `<button>App</button><nexa-toaster [duration]="60000" />` })
class Host {
  readonly toast = inject(NexaToast);
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  return { fixture, toast: fixture.componentInstance.toast, region: document.querySelector("section")! };
}

describe("NexaToaster", () => {
  it("is a polite live region in <body> and draws toasts from the service", async () => {
    const { fixture, toast, region } = await setup();
    expect(region.parentElement).toBe(document.body);
    expect(region.getAttribute("aria-live")).toBe("polite");
    toast.success("Saved", { description: "All good" });
    await fixture.whenStable();
    const item = region.querySelector("li")!;
    expect(item.classList.contains("nexa-toast--success")).toBe(true);
    expect(item.textContent).toContain("All good");
    expect(region.querySelector("[role=alert]")).toBeNull();
    toast.error("Failed");
    await fixture.whenStable();
    expect(region.querySelector("[role=alert]")?.textContent?.trim()).toBe("Failed");
  });

  it("runs the action, marks the toast as closing and keeps focus", async () => {
    const { fixture, toast, region } = await setup();
    fixture.nativeElement.querySelector("button").focus();
    const log: string[] = [];
    toast.show({
      title: "Archived",
      action: { label: "Undo", onClick: () => log.push("undo") },
      onDismiss: (reason) => log.push(reason),
    });
    await fixture.whenStable();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "F8", cancelable: true }));
    expect(document.activeElement).toBe(region);
    region.querySelector<HTMLElement>(".nexa-toast__action")!.click();
    await fixture.whenStable();
    expect(log).toEqual(["undo", "action"]);
    expect(region.querySelector("li")?.dataset["state"]).toBe("closing");
    expect(document.activeElement?.textContent).toBe("App");
  });

  it("removes its region when destroyed", async () => {
    const { fixture } = await setup();
    fixture.destroy();
    expect(document.querySelector("section")).toBeNull();
  });
});
