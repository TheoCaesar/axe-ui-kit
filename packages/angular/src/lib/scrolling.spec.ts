import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NEXA_INFINITE_SCROLL } from "./infinite-scroll/infinite-scroll";
import { NexaReadingProgress } from "./reading-progress/reading-progress";
import { NexaScrollArea } from "./scroll-area/scroll-area";
import { NexaScrollToTop } from "./scroll-to-top/scroll-to-top";
import { NexaScrollspy } from "./scrollspy/scrollspy";
import { NexaStickyBar } from "./sticky-bar/sticky-bar";

async function render<T>(host: new () => T) {
  const fixture = TestBed.createComponent(host);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  return { fixture, host: fixture.componentInstance, root: fixture.nativeElement as HTMLElement };
}
function setSize(element: HTMLElement, scrollHeight: number, clientHeight: number) {
  Object.defineProperty(element, "scrollHeight", { value: scrollHeight, configurable: true });
  Object.defineProperty(element, "clientHeight", { value: clientHeight, configurable: true });
}
const scrollTo = (element: HTMLElement, top: number) => {
  element.scrollTop = top;
  element.dispatchEvent(new Event("scroll"));
};

@Component({
  imports: [NexaReadingProgress, NexaScrollToTop],
  template: `<nexa-reading-progress [container]="box" position="static" />
    <div #box id="box"></div>
    <button nexaScrollToTop [container]="box" threshold="50" showProgress></button>`,
})
class BoxHost {}

it("NexaScrollToTop and NexaReadingProgress follow a box that scrolls", async () => {
  const { fixture, root } = await render(BoxHost);
  const box = root.querySelector<HTMLElement>("#box")!;
  const bar = root.querySelector<HTMLElement>("[role=progressbar]")!;
  const button = root.querySelector("button")!;
  setSize(box, 300, 100);
  box.scrollTo = vi.fn();
  expect(button.getAttribute("aria-label")).toBe("Back to top");
  expect(button.classList).toContain("nexa-scroll-top--contained");
  expect(button.hasAttribute("data-visible")).toBe(false);
  scrollTo(box, 100);
  await vi.waitFor(() => expect(bar.getAttribute("aria-valuenow")).toBe("50"));
  expect(button.hasAttribute("data-visible")).toBe(true);
  button.click();
  expect(box.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }));
  expect(document.activeElement).toBe(box);
  fixture.destroy();
});

@Component({
  imports: [NexaScrollArea],
  template: `<nexa-scroll-area maxHeight="100" label="Rules" hint="fade">Text</nexa-scroll-area>
    <nexa-scroll-area maxHeight="50vh">Text</nexa-scroll-area>`,
})
class AreaHost {}

it("NexaScrollArea shows where there is more", async () => {
  vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(500);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(100);
  const { fixture, root } = await render(AreaHost);
  const [first, second] = root.querySelectorAll<HTMLElement>("nexa-scroll-area");
  const viewport = root.querySelector<HTMLElement>("[role=region]")!;
  expect(first!.style.getPropertyValue("--nexa-scroll-height")).toBe("100px");
  expect(second!.style.getPropertyValue("--nexa-scroll-height")).toBe("50vh");
  expect(first!.hasAttribute("data-more-bottom")).toBe(true);
  expect(viewport.tabIndex).toBe(0);
  scrollTo(viewport, 400);
  expect(first!.hasAttribute("data-more-bottom")).toBe(false);
  expect(first!.hasAttribute("data-more-top")).toBe(true);
  fixture.destroy();
  vi.restoreAllMocks();
});

@Component({
  imports: [NexaStickyBar],
  template: `<nexa-sticky-bar offset="16" [placement]="placement()">Save</nexa-sticky-bar>`,
})
class StickyHost {
  readonly placement = signal<"top" | "bottom">("bottom");
}

it("NexaStickyBar has its mark on the right side", async () => {
  const { fixture, host, root } = await render(StickyHost);
  const bar = root.querySelector<HTMLElement>("nexa-sticky-bar")!;
  expect(bar.style.getPropertyValue("--nexa-sticky-offset")).toBe("16px");
  expect(bar.nextElementSibling!.className).toBe("nexa-sticky-bar__mark");
  host.placement.set("top");
  await fixture.whenStable();
  expect(bar.previousElementSibling!.className).toBe("nexa-sticky-bar__mark");
  expect(root.querySelectorAll(".nexa-sticky-bar__mark")).toHaveLength(1);
  fixture.destroy();
});

@Component({
  imports: [NexaScrollspy],
  template: `<h2 id="one">One</h2>
    <h2 id="two">Two</h2>
    <nexa-scrollspy [items]="items" heading="Contents" offset="60" (valueChange)="value = $event" />`,
})
class SpyHost {
  readonly items = [
    { value: "one", label: "One" },
    { value: "two", label: "Two", level: 2 },
  ];
  value: string | null = null;
}

it("NexaScrollspy marks the section you are reading, and jumps to another", async () => {
  const page = vi.fn();
  document.documentElement.scrollTo = page;
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    const top = this.id === "two" ? 900 : 20;
    return { top, bottom: top, height: 0 } as DOMRect;
  });
  const { fixture, host, root } = await render(SpyHost);
  const [one, two] = root.querySelectorAll("a");
  await vi.waitFor(() => expect(host.value).toBe("one"));
  await fixture.whenStable();
  expect(one!.getAttribute("aria-current")).toBe("location");
  expect(two!.style.getPropertyValue("--nexa-level")).toBe("2");
  two!.click();
  expect(page).toHaveBeenCalledWith(expect.objectContaining({ top: expect.any(Number) }));
  expect(document.activeElement?.id).toBe("two");
  fixture.destroy();
  vi.restoreAllMocks();
});

@Component({
  imports: [NEXA_INFINITE_SCROLL],
  template: `<nexa-infinite-scroll
    [hasMore]="hasMore()"
    [loading]="loading()"
    [error]="error()"
    [mode]="mode()"
    (loadMore)="load()"
    >List</nexa-infinite-scroll
  >`,
})
class InfiniteHost {
  readonly hasMore = signal(true);
  readonly loading = signal(false);
  readonly error = signal(false);
  readonly mode = signal<"auto" | "button">("auto");
  loads = 0;
  load(): void {
    this.loads++;
    this.error.set(false);
    this.loading.set(true);
  }
}

it("NexaInfiniteScroll loads near the end, or after a press", async () => {
  let show = () => {};
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        show = () => callback([{ isIntersecting: true }]);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  const { fixture, host, root } = await render(InfiniteHost);
  const status = root.querySelector("[role=status]")!;
  expect(status.textContent.trim()).toBe("");
  show();
  await fixture.whenStable();
  expect(host.loads).toBe(1);
  expect(status.textContent.trim()).toBe("Loading more…");
  host.loading.set(false);
  host.error.set(true);
  await fixture.whenStable();
  expect(status.textContent.trim()).toBe("Could not load more");
  root.querySelector("button")!.click();
  expect(host.loads).toBe(2);
  host.loading.set(false);
  host.mode.set("button");
  await fixture.whenStable();
  expect(root.querySelector("button")!.textContent.trim()).toBe("Load more");
  host.hasMore.set(false);
  await fixture.whenStable();
  expect(status.textContent.trim()).toBe("You have seen everything");
  fixture.destroy();
  vi.unstubAllGlobals();
});
