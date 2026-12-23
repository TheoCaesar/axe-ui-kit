import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NexaButton } from "./button";

@Component({
  imports: [NexaButton],
  template: `<button nexaButton [variant]="variant()" [loading]="loading()" (click)="clicks = clicks + 1">
    Save
  </button>`,
})
class Host {
  readonly variant = signal<"primary" | "secondary">("primary");
  readonly loading = signal(false);
  clicks = 0;
}

@Component({
  imports: [NexaButton],
  template: `<button nexaButton variant="ghost" color="danger" iconOnly aria-label="Delete">
    <svg></svg>
  </button>`,
})
class IconHost {}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const button: HTMLButtonElement = fixture.nativeElement.querySelector("button");
  return { fixture, host: fixture.componentInstance, button };
}

describe("NexaButton", () => {
  it("applies core classes and attributes", () => {
    const { button } = setup();
    // Angular may order classes differently, so compare as a set.
    expect([...button.classList].sort()).toEqual(["nexa-button", "nexa-button--md", "nexa-button--primary"]);
    expect(button.getAttribute("type")).toBe("button");
  });

  it("has colours and a square shape for an icon", () => {
    const fixture = TestBed.createComponent(IconHost);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector("button");
    expect(button.classList.contains("nexa-button--color-danger")).toBe(true);
    expect(button.classList.contains("nexa-button--icon-only")).toBe(true);
    expect(button.getAttribute("aria-label")).toBe("Delete");
  });

  it("reacts to input changes", () => {
    const { fixture, host, button } = setup();
    host.variant.set("secondary");
    fixture.detectChanges();
    expect(button.classList.contains("nexa-button--secondary")).toBe(true);
  });

  it("forwards clicks", () => {
    const { host, button } = setup();
    button.click();
    expect(host.clicks).toBe(1);
  });

  it("swallows clicks while loading", () => {
    const { fixture, host, button } = setup();
    host.loading.set(true);
    fixture.detectChanges();
    button.click();
    expect(host.clicks).toBe(0);
    expect(button.getAttribute("aria-busy")).toBe("true");
  });
});
