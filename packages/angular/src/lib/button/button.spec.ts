import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { AxeButton } from "./button";

@Component({
  imports: [AxeButton],
  template: `<button axeButton [variant]="variant()" [loading]="loading()" (click)="clicks = clicks + 1">
    Save
  </button>`,
})
class Host {
  readonly variant = signal<"primary" | "secondary">("primary");
  readonly loading = signal(false);
  clicks = 0;
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const button: HTMLButtonElement = fixture.nativeElement.querySelector("button");
  return { fixture, host: fixture.componentInstance, button };
}

describe("AxeButton", () => {
  it("applies core classes and attributes", () => {
    const { button } = setup();
    // Angular may order classes differently, so compare as a set.
    expect([...button.classList].sort()).toEqual(["axe-button", "axe-button--md", "axe-button--primary"]);
    expect(button.getAttribute("type")).toBe("button");
  });

  it("reacts to input changes", () => {
    const { fixture, host, button } = setup();
    host.variant.set("secondary");
    fixture.detectChanges();
    expect(button.classList.contains("axe-button--secondary")).toBe(true);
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
