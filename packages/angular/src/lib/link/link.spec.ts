import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NexaButton } from "../button/button";
import { NexaLink } from "./link";

@Component({
  imports: [NexaButton, NexaLink],
  template: `
    <a nexaLink href="#a" color="neutral" underline="hover" [disabled]="disabled()" (click)="onClick($event)"
      >Prices</a
    >
    <a nexaLink href="#b" external>Docs</a>
    <a nexaButton href="#c" size="lg" [disabled]="disabled()" (click)="onClick($event)">Start</a>
  `,
})
class Host {
  readonly disabled = signal(false);
  clicks = 0;
  onClick(event: Event): void {
    event.preventDefault();
    this.clicks++;
  }
}

describe("NexaLink", () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const links = [...(fixture.nativeElement as HTMLElement).querySelectorAll("a")];
    return { fixture, host: fixture.componentInstance, links };
  }

  it("has the classes of the core, and says that it opens a new tab", async () => {
    const { links } = await setup();
    expect([...links[0]!.classList]).toEqual([
      "nexa-link",
      "nexa-link--neutral",
      "nexa-link--underline-hover",
    ]);
    expect(links[1]!.target).toBe("_blank");
    expect(links[1]!.rel).toBe("noopener noreferrer");
    expect(links[1]!.textContent).toContain("(opens in a new tab)");
  });

  it("goes nowhere when it is off, also when it looks like a button", async () => {
    const { fixture, host, links } = await setup();
    const button = links[2]!;
    expect([...button.classList].sort()).toEqual(["nexa-button", "nexa-button--lg", "nexa-button--primary"]);
    expect(button.hasAttribute("type")).toBe(false);
    links[0]!.click();
    button.click();
    expect(host.clicks).toBe(2);
    host.disabled.set(true);
    await fixture.whenStable();
    links[0]!.click();
    button.click();
    expect(host.clicks).toBe(2);
    for (const link of [links[0]!, button]) {
      expect(link.getAttribute("aria-disabled")).toBe("true");
      expect(link.tabIndex).toBe(-1);
      expect(link.hasAttribute("disabled")).toBe(false);
    }
  });
});
