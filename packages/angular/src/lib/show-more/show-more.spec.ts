import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NexaShowMore, NexaTruncatedText } from "./show-more";

@Component({
  imports: [NexaShowMore],
  template: `<nexa-show-more initial="3" [step]="step()" (shownChange)="shown.push($event)">
    <ul>
      @for (row of rows; track row) {
        <li>Row {{ row }}</li>
      }
    </ul>
  </nexa-show-more>`,
})
class ListHost {
  readonly rows = [1, 2, 3, 4, 5, 6, 7, 8];
  readonly step = signal<number | undefined>(undefined);
  readonly shown: number[] = [];
}
@Component({
  imports: [NexaTruncatedText],
  template: `<nexa-truncated-text lines="2">Long</nexa-truncated-text>`,
})
class TextHost {}

async function render<T>(host: new () => T) {
  const fixture = TestBed.createComponent(host);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const root: HTMLElement = fixture.nativeElement;
  const press = async (name: string) => {
    const button = root.querySelector("button")!;
    expect(button.textContent.trim()).toBe(name);
    button.click();
    await fixture.whenStable();
  };
  return { fixture, host: fixture.componentInstance, root, press };
}

describe("NexaShowMore", () => {
  const visible = (root: HTMLElement) => root.querySelectorAll("li:not([data-nexa-more-hidden])").length;

  it("shows the rest of a list, and moves the focus there", async () => {
    const { fixture, root, press } = await render(ListHost);
    expect(visible(root)).toBe(3);
    await press("Show 5 more");
    expect(visible(root)).toBe(8);
    expect(document.activeElement?.textContent).toBe("Row 4");
    await press("Show less");
    expect(visible(root)).toBe(3);
    fixture.destroy();
  });

  it("goes in steps", async () => {
    const { fixture, host, root, press } = await render(ListHost);
    host.step.set(3);
    await fixture.whenStable();
    await press("Show 3 more");
    expect(visible(root)).toBe(6);
    await press("Show 2 more");
    expect(host.shown).toEqual([6, 8]);
    fixture.destroy();
  });
});

describe("NexaTruncatedText", () => {
  it("only has a button when the text doesn't fit", async () => {
    const short = await render(TextHost);
    expect(short.root.querySelector("button")).toBeNull();
    vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(200);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(60);
    const { root, press } = await render(TextHost);
    const text = root.querySelector<HTMLElement>("nexa-truncated-text")!;
    expect(text.style.getPropertyValue("--nexa-lines")).toBe("2");
    await press("Show more");
    expect(text.hasAttribute("data-expanded")).toBe(true);
    await press("Show less");
    expect(text.hasAttribute("data-expanded")).toBe(false);
    vi.restoreAllMocks();
  });
});
