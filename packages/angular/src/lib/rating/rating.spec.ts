import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { NEXA_RATING } from "./rating";

@Component({
  imports: [...NEXA_RATING, ReactiveFormsModule],
  template: `
    <nexa-rating
      label="Your rating"
      clearable
      max="3"
      [formControl]="stars"
      (hoverChange)="hovered.push($event)"
    />
    <nexa-rating label="Reviews" readOnly [value]="average()">
      <ng-template nexaRatingIcon let-filled="filled">{{ filled ? "♥" : "♡" }}</ng-template>
    </nexa-rating>
  `,
})
class Host {
  readonly stars = new FormControl<number | null>(null, Validators.required);
  readonly average = signal(4.3);
  readonly hovered: (number | null)[] = [];
}

describe("NexaRating", () => {
  it("gives stars, shows them under the mouse, and clears", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const { stars, hovered } = fixture.componentInstance;
    const group = root.querySelector("[role=radiogroup]")!;
    const radios = [...group.querySelectorAll("input")];
    const fills = () =>
      [...group.querySelectorAll<HTMLElement>(".nexa-rating__item")].map((item) =>
        item.style.getPropertyValue("--nexa-rating-fill"),
      );
    expect(radios.map((radio) => radio.getAttribute("aria-label"))).toEqual(["1 of 3", "2 of 3", "3 of 3"]);
    expect(group.getAttribute("aria-required")).toBe("true");
    radios[1]!.click();
    await fixture.whenStable();
    expect(stars.value).toBe(2);
    expect(fills()).toEqual(["100%", "100%", "0%"]);
    radios[0]!.dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" }));
    await fixture.whenStable();
    expect(fills()).toEqual(["100%", "0%", "0%"]);
    group.dispatchEvent(new PointerEvent("pointerleave"));
    expect(hovered).toEqual([1, null]);
    radios[1]!.click();
    await fixture.whenStable();
    expect(stars.value).toBeNull();
    expect(radios[1]!.checked).toBe(false);
  });

  it("only shows an average when read-only, with your own icon", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const image: HTMLElement = fixture.nativeElement.querySelector("[role=img]");
    expect(image.getAttribute("aria-label")).toBe("4.3 of 5");
    expect(image.querySelector("input")).toBeNull();
    expect(image.querySelector(".nexa-rating__icon")!.textContent!.trim()).toBe("♡");
    expect(image.querySelector(".nexa-rating__icon--filled")!.textContent!.trim()).toBe("♥");
  });
});
