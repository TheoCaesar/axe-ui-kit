import { afterEach, describe, expect, it, vi } from "vitest";
import { isLayerDismissPress, layerStack, openLayer, type LayerElement } from "./layer";

/** A tiny stand-in for `document` that calls its listeners by hand. */
function fakeDocument() {
  const listeners = new Set<{ type: string; listener: (event: unknown) => void }>();
  return {
    addEventListener: (type: string, listener: (event: unknown) => void) =>
      void listeners.add({ type, listener }),
    removeEventListener(type: string, listener: (event: unknown) => void) {
      for (const l of listeners) if (l.type === type && l.listener === listener) listeners.delete(l);
    },
    send(type: string, init: object) {
      const event = {
        defaultPrevented: false,
        preventDefault() {
          this.defaultPrevented = true;
        },
        ...init,
      };
      for (const l of [...listeners]) if (l.type === type) l.listener(event);
      return event;
    },
    listeners,
  };
}
const box = (...nodes: unknown[]): LayerElement => ({ contains: (node: unknown) => nodes.includes(node) });

afterEach(() => ["a", "b"].forEach((id) => layerStack.remove(id)));

describe("openLayer", () => {
  it("sends Escape to the top layer only", () => {
    const doc = fakeDocument();
    const [a, b] = [vi.fn(), vi.fn()];
    const closeA = openLayer(doc, { id: "a", element: box(), onEscape: a });
    const closeB = openLayer(doc, { id: "b", element: box(), onEscape: b });
    doc.send("keydown", { key: "Escape" });
    expect([a.mock.calls.length, b.mock.calls.length]).toEqual([0, 1]);
    closeB();
    doc.send("keydown", { key: "Escape", defaultPrevented: true }); // someone else used it
    doc.send("keydown", { key: "Escape" });
    expect(a).toHaveBeenCalledOnce();
    closeA();
    expect(doc.listeners.size).toBe(0);
  });

  it("closes on presses outside, but not on the trigger, in a layer above or on a toast", () => {
    const doc = fakeDocument();
    const [a, b] = [vi.fn(), vi.fn()];
    openLayer(doc, {
      id: "a",
      element: box("in a"),
      getInsideElements: () => [box("trigger"), null],
      onOutsidePress: a,
    });
    openLayer(doc, { id: "b", element: box("in b"), onOutsidePress: b });
    doc.send("pointerdown", { target: "in b" });
    doc.send("pointerdown", { target: { closest: () => ({}) } });
    expect(a).not.toHaveBeenCalled();
    expect(b).not.toHaveBeenCalled();
    doc.send("pointerdown", { target: "trigger" });
    expect(a).not.toHaveBeenCalled();
    expect(b).toHaveBeenCalledOnce();
    const press = doc.send("pointerdown", { target: "page" });
    expect(a).toHaveBeenCalledOnce();
    expect(isLayerDismissPress(press)).toBe(true);
  });
});
