import { describe, expect, it } from "vitest";
import { filterTabbable, getFocusTrapTarget, getInitialFocusTarget } from "./focus";

const el = (name: string, tabIndex = 0, insideHidden = false) => ({
  name,
  tabIndex,
  closest: () => (insideHidden ? {} : null),
});

describe("filterTabbable", () => {
  it("drops tabindex=-1 and hidden subtrees", () => {
    const a = el("a");
    const b = el("b", -1);
    const c = el("c", 0, true);
    expect(filterTabbable([a, b, c])).toEqual([a]);
  });
});

describe("getFocusTrapTarget", () => {
  const [a, b, c] = ["a", "b", "c"];
  const list = [a, b, c];

  it("wraps forward from the last element", () => {
    expect(getFocusTrapTarget(list, c, false, "panel")).toBe(a);
  });
  it("wraps backward from the first element", () => {
    expect(getFocusTrapTarget(list, a, true, "panel")).toBe(c);
  });
  it("lets Tab move normally in the middle", () => {
    expect(getFocusTrapTarget(list, b, false, "panel")).toBeNull();
    expect(getFocusTrapTarget(list, b, true, "panel")).toBeNull();
  });
  it("pulls focus back in from the container or outside", () => {
    expect(getFocusTrapTarget(list, "panel", false, "panel")).toBe(a);
    expect(getFocusTrapTarget(list, "elsewhere", true, "panel")).toBe(c);
  });
  it("keeps focus on the fallback when nothing is tabbable", () => {
    expect(getFocusTrapTarget([], "panel", false, "panel")).toBe("panel");
  });
});

describe("getInitialFocusTarget", () => {
  it("prefers explicit, then autofocus, then first tabbable that is not avoided", () => {
    expect(getInitialFocusTarget({ explicit: "x", autofocus: "y", tabbables: ["z"], fallback: "p" })).toBe(
      "x",
    );
    expect(getInitialFocusTarget({ autofocus: "y", tabbables: ["z"], fallback: "p" })).toBe("y");
    expect(getInitialFocusTarget({ tabbables: ["close", "ok"], avoid: "close", fallback: "p" })).toBe("ok");
    expect(getInitialFocusTarget({ tabbables: ["close"], avoid: "close", fallback: "p" })).toBe("close");
    expect(getInitialFocusTarget({ tabbables: [], fallback: "p" })).toBe("p");
  });
});
