import { describe, expect, it, vi } from "vitest";
import { getCollapsibleClassName, getCollapsibleTriggerAttributes } from "./collapsible/collapsible";
import { getInfiniteScrollView } from "./infinite-scroll/infinite-scroll";
import { getArticleProgress, getReadingProgressClassName } from "./reading-progress/reading-progress";
import { getScrollAreaClassName, getScrollEdges } from "./scroll-area/scroll-area";
import { attachScrollToTop, getScrollToTopClassName, goToTop } from "./scroll-to-top/scroll-to-top";
import { getCurrentSection, getScrollspyClassName, isPlainClick } from "./scrollspy/scrollspy";
import { getNextShown, watchTruncation } from "./show-more/show-more";
import { attachStickyBar, getStickyBarClassName, type StickyBarOptions } from "./sticky-bar/sticky-bar";

describe("collapsible", () => {
  it("has classes and ARIA", () => {
    expect(getCollapsibleClassName()).toBe("nexa-collapsible nexa-collapsible--plain nexa-collapsible--md");
    expect(getCollapsibleClassName({ bordered: true, inline: true })).toContain("--inline");
    expect(getCollapsibleTriggerAttributes(true, "p")["aria-expanded"]).toBe("true");
  });
});

describe("show more", () => {
  it("shows all, or a step more", () => {
    expect(getNextShown(3, 12)).toBe(12);
    expect(getNextShown(3, 12, 5)).toBe(8);
    expect(getNextShown(10, 12, 5)).toBe(12);
  });

  it("knows if a text is cut off", () => {
    const onChange = vi.fn();
    watchTruncation({ scrollHeight: 90, clientHeight: 60 }, onChange);
    expect(onChange).toHaveBeenLastCalledWith(true);
    watchTruncation({ scrollHeight: 61, clientHeight: 60 }, onChange);
    expect(onChange).toHaveBeenLastCalledWith(false);
  });
});

describe("scroll area", () => {
  const box = { scrollHeight: 300, clientHeight: 100, scrollWidth: 200, clientWidth: 100 };

  it("knows on which side there is more", () => {
    expect(getScrollEdges({ ...box, scrollTop: 0, scrollLeft: 0 })).toEqual({
      top: false,
      bottom: true,
      left: false,
      right: true,
    });
    expect(getScrollEdges({ ...box, scrollTop: 200, scrollLeft: 100 })).toEqual({
      top: true,
      bottom: false,
      left: true,
      right: false,
    });
  });

  it("works from right to left", () => {
    const start = getScrollEdges({ ...box, scrollTop: 0, scrollLeft: 0 });
    const end = getScrollEdges({ ...box, scrollTop: 0, scrollLeft: -100 });
    expect(end.left).toBe(false);
    expect(end.right).toBe(true);
    expect(start.right).toBe(true);
  });

  it("has classes", () => {
    expect(getScrollAreaClassName()).toBe(
      "nexa-scroll-area nexa-scroll-area--vertical nexa-scroll-area--hint-shadow",
    );
  });
});

describe("scroll to top", () => {
  it("shows up after the threshold", () => {
    const button = { toggleAttribute: vi.fn(), style: { setProperty: vi.fn() } };
    const box = { scrollTop: 0, scrollHeight: 1000, clientHeight: 500 };
    let update = () => {};
    const scroller = {
      box,
      watch: (fn: () => void) => {
        update = fn;
        fn();
        return () => {};
      },
    } as never;
    attachScrollToTop(button, scroller, 100);
    expect(button.toggleAttribute).toHaveBeenLastCalledWith("data-visible", false);
    box.scrollTop = 250;
    update();
    expect(button.toggleAttribute).toHaveBeenLastCalledWith("data-visible", true);
    expect(button.style.setProperty).toHaveBeenLastCalledWith("--nexa-progress", "0.5");
    expect(getScrollToTopClassName({ contained: true })).toContain("nexa-scroll-top--contained");
  });

  it("takes the focus along", () => {
    const scroller = { scrollTo: vi.fn() };
    const box = { hasAttribute: () => false, setAttribute: vi.fn(), style: { outline: "" }, focus: vi.fn() };
    goToTop(scroller as never, box);
    expect(scroller.scrollTo).toHaveBeenCalledWith(0);
    expect(box.setAttribute).toHaveBeenCalledWith("tabindex", "-1");
    expect(box.focus).toHaveBeenCalledWith({ preventScroll: true });
  });
});

describe("reading progress", () => {
  it("only counts the article", () => {
    // 1000 px high in a window of 500: half of the way is after 250 px.
    expect(getArticleProgress({ top: 200, height: 1000 }, 0, 500)).toBe(0);
    expect(getArticleProgress({ top: -250, height: 1000 }, 0, 500)).toBe(0.5);
    expect(getArticleProgress({ top: -900, height: 1000 }, 0, 500)).toBe(1);
  });

  it("a short article is read when all of it is in view", () => {
    expect(getArticleProgress({ top: 100, height: 200 }, 0, 500)).toBe(1);
    expect(getArticleProgress({ top: 400, height: 200 }, 0, 500)).toBe(0);
    expect(getReadingProgressClassName()).toContain("nexa-reading-progress--top");
  });
});

describe("sticky bar", () => {
  function setup(options: StickyBarOptions) {
    let scroll = () => {};
    const rects = { bar: { top: 100, bottom: 150 }, mark: { top: 150, bottom: 150 } };
    const attributes = new Set<string>();
    const bar = {
      getBoundingClientRect: () => rects.bar,
      toggleAttribute: (name: string, on: boolean) =>
        void (on ? attributes.add(name) : attributes.delete(name)),
      contains: () => false,
    };
    const doc = {
      activeElement: null,
      addEventListener: (type: string, fn: (event: unknown) => void) => {
        if (type === "scroll") scroll = () => fn({});
      },
      removeEventListener: vi.fn(),
    };
    const stop = attachStickyBar(
      bar,
      { getBoundingClientRect: () => rects.mark },
      { doc, getOptions: () => options },
    );
    const move = (top: number) => {
      rects.mark = { top, bottom: top };
      scroll();
    };
    return { attributes, move, stop, doc };
  }

  it("knows when it sticks", () => {
    const { attributes, move, stop, doc } = setup({});
    expect(attributes.has("data-stuck")).toBe(false);
    move(600);
    expect(attributes.has("data-stuck")).toBe(true);
    stop();
    expect(doc.removeEventListener).toHaveBeenCalled();
  });

  it("goes away while scrolling down, and comes back", () => {
    const { attributes, move } = setup({ hideOnScroll: true });
    move(900);
    move(700);
    expect(attributes.has("data-away")).toBe(true);
    move(800);
    expect(attributes.has("data-away")).toBe(false);
    expect(getStickyBarClassName({ floating: true })).toContain("nexa-sticky-bar--floating");
  });
});

describe("scrollspy", () => {
  const sections = [
    { value: "a", top: -300 },
    { value: "b", top: 40 },
    { value: "c", top: 700 },
  ];
  it("finds the current section", () => {
    expect(getCurrentSection(sections, 96, false)).toBe("b");
    expect(getCurrentSection(sections, 96, true)).toBe("c");
    expect(getCurrentSection([{ value: "a", top: 500 }], 96, false)).toBe("a");
    expect(getCurrentSection([], 96, true)).toBeNull();
    expect(getScrollspyClassName()).toContain("nexa-scrollspy--line");
  });

  it("leaves Ctrl+click to the browser", () => {
    const click = { button: 0, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false };
    expect(isPlainClick(click)).toBe(true);
    expect(isPlainClick({ ...click, ctrlKey: true })).toBe(false);
  });
});

describe("infinite scroll", () => {
  const state = { hasMore: true, loading: false, error: false };
  it("knows what to show", () => {
    expect(getInfiniteScrollView(state)).toBe("auto");
    expect(getInfiniteScrollView({ ...state, loading: true, error: true })).toBe("loading");
    expect(getInfiniteScrollView({ ...state, error: true })).toBe("error");
    expect(getInfiniteScrollView({ ...state, hasMore: false })).toBe("end");
    expect(getInfiniteScrollView({ ...state, mode: "button" })).toBe("button");
    expect(getInfiniteScrollView({ ...state, autoLoads: 2, loads: 2 })).toBe("button");
  });
});
