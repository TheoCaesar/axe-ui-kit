import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NEXA_CAROUSEL } from "./carousel";

// jsdom has no layout, so this uses "fade", where every slide is a stop.
@Component({
  imports: [NEXA_CAROUSEL],
  template: `<section
    nexaCarousel
    ariaLabel="Photos"
    effect="fade"
    [loop]="loop()"
    [autoplay]="autoplay()"
    interval="30"
    speed="10"
    [(index)]="index"
  >
    <div nexaCarouselSlide>One</div>
    <div nexaCarouselSlide aria-label="Second">Two</div>
    <div nexaCarouselSlide>Three</div>
  </section>`,
})
class Host {
  readonly loop = signal(false);
  readonly autoplay = signal(false);
  readonly index = signal(0);
}

describe("NexaCarousel", () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const button = (name: string) => root.querySelector<HTMLElement>(`button[aria-label="${name}"]`)!;
    const click = async (name: string) => {
      button(name).click();
      await fixture.whenStable();
    };
    const current = () => root.querySelector("[data-active]")?.textContent;
    return { fixture, host: fixture.componentInstance, root, button, click, current };
  }
  afterEach(() => (document.body.innerHTML = ""));

  it("names its parts and goes with arrows and dots", async () => {
    const { host, root, button, click, current } = await setup();
    const names = [...root.querySelectorAll("[nexaCarouselSlide]")].map((el) =>
      el.getAttribute("aria-label"),
    );
    expect(names).toEqual(["1 of 3", "Second", "3 of 3"]);
    expect(button("Previous slide").getAttribute("aria-disabled")).toBe("true");
    await click("Next slide");
    expect(current()).toBe("Two");
    expect(host.index()).toBe(1);
    expect(root.querySelector("[role=status]")!.textContent).toBe("Second");
    await click("Go to slide 3");
    await click("Next slide");
    expect(host.index()).toBe(2);
  });

  it("goes round, and follows the index", async () => {
    const { fixture, host, click, current } = await setup();
    host.loop.set(true);
    await fixture.whenStable();
    await click("Previous slide");
    expect(current()).toBe("Three");
    host.index.set(1);
    await fixture.whenStable();
    expect(current()).toBe("Two");
  });

  it("moves by itself until someone pauses it", async () => {
    const { fixture, host, button, click } = await setup();
    host.autoplay.set(true);
    await fixture.whenStable();
    expect(button("Stop moving")).toBeTruthy();
    await new Promise((resolve) => setTimeout(resolve, 60));
    await fixture.whenStable();
    expect(host.index()).toBeGreaterThan(0);
    await click("Stop moving");
    const stopped = host.index();
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(host.index()).toBe(stopped);
  });
});
