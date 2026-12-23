import { describe, expect, it, vi } from "vitest";
import { attachDataTable } from "./attach";

/** A stand-in for the browser: core has no DOM, so its tests don't either. */
class FakeElement {
  attributes = new Map<string, string>();
  listeners = new Map<string, Array<(event: unknown) => void>>();
  style = {
    values: new Map<string, string>(),
    setProperty: (k: string, v: string) => this.style.values.set(k, v),
  };
  children: FakeElement[] = [];
  parent: FakeElement | null = null;
  scrollTop = 0;
  scrollLeft = 0;
  scrollWidth = 500;
  scrollHeight = 200;
  clientWidth = 300;
  clientHeight = 200;
  constructor(
    attributes: Record<string, string> = {},
    public rect = { left: 0, right: 0, width: 0, height: 0 },
    readonly tag = "",
  ) {
    for (const [key, value] of Object.entries(attributes)) this.attributes.set(key, value);
  }
  add(...children: FakeElement[]) {
    for (const child of children) child.parent = this;
    this.children.push(...children);
    return this;
  }
  getAttribute = (name: string) => this.attributes.get(name) ?? null;
  setAttribute = (name: string, value: string) => void this.attributes.set(name, value);
  removeAttribute = (name: string) => void this.attributes.delete(name);
  toggleAttribute = (name: string, force?: boolean) => {
    if (force) this.attributes.set(name, "");
    else this.attributes.delete(name);
    return !!force;
  };
  getBoundingClientRect = () => this.rect;
  private matches(selector: string) {
    const attribute = /\[([\w-]+)\]/.exec(selector)?.[1];
    return attribute ? this.attributes.has(attribute) : this.tag === selector;
  }
  closest = (selector: string): FakeElement | null =>
    this.matches(selector) ? this : (this.parent?.closest(selector) ?? null);
  querySelectorAll = (selector: string): FakeElement[] =>
    this.children.flatMap((child) => [
      ...(child.matches(selector) ? [child] : []),
      ...child.querySelectorAll(selector),
    ]);
  addEventListener = (type: string, listener: (event: unknown) => void) =>
    void this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener]);
  removeEventListener = (type: string, listener: (event: unknown) => void) =>
    void this.listeners.set(
      type,
      (this.listeners.get(type) ?? []).filter((one) => one !== listener),
    );
  fire = (type: string, target: FakeElement, init: object = {}) => {
    const event = {
      target,
      pointerId: 1,
      pointerType: "mouse",
      button: 0,
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
      ...init,
    };
    for (const listener of this.listeners.get(type) ?? []) listener(event);
    return event;
  };
}

function setup(rtl = false) {
  const head = (id: string, left: number, extra: Record<string, string> = {}) =>
    new FakeElement(
      { "data-column": id, "data-reorder": "", ...extra },
      { left, right: left + 100, width: 100, height: 40 },
    ).add(new FakeElement({ "data-resize": id }));
  const heads = [
    head("a", 0, { "data-pin": "start" }),
    head("b", 100, { "data-pin": "start" }),
    head("c", 200),
  ];
  const thead = new FakeElement({}, { left: 0, right: 300, width: 300, height: 40 }, "thead");
  const scroller = new FakeElement().add(thead.add(...heads));
  const options = {
    isRtl: () => rtl,
    onResize: vi.fn(),
    onResizeReset: vi.fn(),
    onMove: vi.fn(),
    onViewport: vi.fn(),
  };
  const table = attachDataTable(scroller, options);
  return { scroller, heads, options, table };
}

describe("attachDataTable", () => {
  it("measures pinned columns and marks what is out of view", () => {
    const { scroller, heads, options } = setup();
    expect([...scroller.style.values]).toEqual([
      ["--nexa-view-width", "300px"],
      ["--nexa-caption-height", "0px"],
      ["--nexa-head-height", "40px"],
      ["--nexa-foot-height", "0px"],
      ["--nexa-pin-0", "0px"],
      ["--nexa-pin-1", "100px"],
    ]);
    expect(heads[0]!.children[0]!.getAttribute("aria-valuenow")).toBe("100");
    expect(scroller.attributes.has("data-scrolled-start")).toBe(false);
    expect(scroller.attributes.has("data-scrolled-end")).toBe(true);
    expect(scroller.getAttribute("tabindex")).toBe("0");
    scroller.scrollLeft = 200;
    scroller.fire("scroll", scroller);
    expect(scroller.attributes.has("data-scrolled-start")).toBe(true);
    expect(scroller.attributes.has("data-scrolled-end")).toBe(false);
    expect(options.onViewport).toHaveBeenLastCalledWith({ scrollTop: 0, height: 200 });
  });

  it("resizes with the mouse, the keyboard and a double click", () => {
    const { scroller, heads, options } = setup();
    const handle = heads[2]!.children[0]!;
    scroller.fire("pointerdown", handle, { clientX: 300 });
    scroller.fire("pointermove", handle, { clientX: 340 });
    expect(options.onResize).toHaveBeenLastCalledWith("c", 140, { a: 100, b: 100, c: 100 });
    scroller.fire("pointerup", handle, { clientX: 340 });
    scroller.fire("pointermove", handle, { clientX: 400 });
    expect(options.onResize).toHaveBeenCalledTimes(1);
    scroller.fire("keydown", handle, { key: "ArrowLeft" });
    expect(options.onResize).toHaveBeenLastCalledWith("c", 84, expect.anything());
    scroller.fire("dblclick", handle);
    expect(options.onResizeReset).toHaveBeenCalledWith("c");
  });

  it("resizes the other way in right-to-left", () => {
    const { scroller, heads, options } = setup(true);
    const handle = heads[2]!.children[0]!;
    scroller.fire("pointerdown", handle, { clientX: 300 });
    scroller.fire("pointermove", handle, { clientX: 280 });
    expect(options.onResize).toHaveBeenLastCalledWith("c", 120, expect.anything());
  });

  it("moves a column, and doesn't sort after it", () => {
    const { scroller, heads, options } = setup();
    scroller.fire("pointerdown", heads[2]!, { clientX: 250 });
    scroller.fire("pointermove", heads[2]!, { clientX: 252 });
    expect(heads[2]!.attributes.has("data-dragging")).toBe(false);
    scroller.fire("pointermove", heads[2]!, { clientX: 120 });
    expect(heads[1]!.getAttribute("data-drop")).toBe("before");
    scroller.fire("pointermove", heads[2]!, { clientX: 80 });
    expect(heads[1]!.getAttribute("data-drop")).toBeNull();
    expect(heads[0]!.getAttribute("data-drop")).toBe("after");
    scroller.fire("pointerup", heads[2]!, { clientX: 80 });
    expect(options.onMove).toHaveBeenCalledWith("c", "a", "after");
    expect(scroller.fire("click", heads[2]!).stopPropagation).toHaveBeenCalled();
  });

  it("leaves clicks and fingers alone", () => {
    const { scroller, heads, options, table } = setup();
    scroller.fire("pointerdown", heads[2]!, { clientX: 250 });
    scroller.fire("pointerup", heads[2]!, { clientX: 250 });
    expect(scroller.fire("click", heads[2]!).stopPropagation).not.toHaveBeenCalled();
    scroller.fire("pointerdown", heads[2]!, { clientX: 250, pointerType: "touch" });
    scroller.fire("pointermove", heads[2]!, { clientX: 50, pointerType: "touch" });
    scroller.fire("pointerup", heads[2]!, { clientX: 50, pointerType: "touch" });
    expect(options.onMove).not.toHaveBeenCalled();
    table.detach();
    expect([...scroller.listeners.values()].flat()).toEqual([]);
  });
});
