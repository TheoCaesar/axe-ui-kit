import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NEXA_MENU } from "../menu/menu";
import { NEXA_UTILITY_BUTTONS } from "./utility-buttons";

@Component({
  imports: [NEXA_MENU, NEXA_UTILITY_BUTTONS],
  template: `
    <button nexaBackButton></button>
    <a nexaBackButton href="#orders">All orders</a>
    <button nexaCloseButton label="Close the filters" size="sm" (click)="closed = true"></button>
    <button
      nexaMoreButton
      label="Actions for Anna"
      orientation="vertical"
      variant="ghost"
      [nexaMenuTrigger]="menu"
    ></button>
    <nexa-menu #menu><button nexaMenuItem>Rename</button></nexa-menu>
  `,
})
class Host {
  closed = false;
}

describe("the utility buttons", () => {
  it("have a look, a name and an icon of their own", async () => {
    const fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const back = root.querySelector<HTMLButtonElement>("button.nexa-back-button")!;
    const link = root.querySelector<HTMLAnchorElement>("a.nexa-back-button")!;
    const close = root.querySelector<HTMLButtonElement>(".nexa-close-button")!;
    const more = root.querySelector<HTMLButtonElement>(".nexa-more-button")!;
    expect(back.textContent.trim()).toBe("Back");
    expect(link.textContent.trim()).toBe("All orders");
    expect(link.classList).toContain("nexa-button--secondary");
    expect(root.querySelectorAll("svg path")).toHaveLength(4);

    const goBack = vi.spyOn(history, "back").mockImplementation(() => {});
    vi.spyOn(history, "length", "get").mockReturnValue(2);
    back.click();
    expect(goBack).toHaveBeenCalledOnce();

    expect(close.getAttribute("aria-label")).toBe("Close the filters");
    expect([...close.classList].sort()).toEqual([
      "nexa-button",
      "nexa-button--icon-only",
      "nexa-button--secondary",
      "nexa-button--sm",
      "nexa-close-button",
    ]);
    close.click();
    expect(fixture.componentInstance.closed).toBe(true);

    expect(more.classList).toContain("nexa-button--ghost");
    more.click();
    await fixture.whenStable();
    expect(document.querySelector("[role=menuitem]")?.textContent).toContain("Rename");
    fixture.destroy();
    vi.restoreAllMocks();
  });
});
