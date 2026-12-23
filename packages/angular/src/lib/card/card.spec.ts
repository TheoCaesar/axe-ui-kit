import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NEXA_CARD } from "./card";

@Component({
  imports: [NEXA_CARD],
  template: `
    <nexa-card variant="elevated" divided>
      <nexa-card-media ratio="16 / 9"><img src="data:," alt="" /></nexa-card-media>
      <nexa-card-header>
        <i nexaCardStart></i>
        <h3 nexaCardTitle><button nexaCardLink [attr.aria-pressed]="chosen()">Lisbon</button></h3>
        <p nexaCardDescription>3 nights</p>
        <button nexaCardAction>Edit</button>
      </nexa-card-header>
      <nexa-card-body>Text</nexa-card-body>
      <nexa-card-footer align="end">Foot</nexa-card-footer>
    </nexa-card>
    <article nexaCard [selected]="chosen()"><a nexaCardLink href="/x">Link</a></article>
  `,
})
class Host {
  readonly chosen = signal(true);
}

describe("NexaCard", () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it("puts everything in its place", () => {
    const card = setup().querySelector("nexa-card")!;
    expect([...card.classList].sort()).toEqual([
      "nexa-card",
      "nexa-card--divided",
      "nexa-card--elevated",
      "nexa-card--md",
      "nexa-card--vertical",
    ]);
    expect(card.querySelector(".nexa-card__header > i")?.className).toBe("nexa-card__start");
    expect(card.querySelector(".nexa-card__heading")?.textContent).toContain("3 nights");
    expect(card.querySelector(".nexa-card__action")?.textContent).toBe("Edit");
    expect(card.querySelector("nexa-card-footer")?.classList.contains("nexa-card__footer--end")).toBe(true);
  });

  it("works on your own elements and links", () => {
    const root = setup();
    expect(root.querySelector("article")?.classList.contains("nexa-card--selected")).toBe(true);
    const button = root.querySelector("button.nexa-card__link");
    expect(button?.getAttribute("type")).toBe("button");
    expect(button?.getAttribute("aria-pressed")).toBe("true");
    expect(root.querySelector("a.nexa-card__link")?.hasAttribute("type")).toBe(false);
  });
});
