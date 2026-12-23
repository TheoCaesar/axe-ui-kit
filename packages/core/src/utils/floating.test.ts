import { describe, expect, it } from "vitest";
import { createPointReference, getPlacementSide, mirrorPlacement } from "./floating";

describe("placements", () => {
  it("reads the side and mirrors left and right only", () => {
    expect(getPlacementSide("bottom-start")).toBe("bottom");
    expect(mirrorPlacement("right-start")).toBe("left-start");
    expect(mirrorPlacement("left")).toBe("right");
    expect(mirrorPlacement("top-end")).toBe("top-end");
  });
  it("moves a point along with the element it belongs to", () => {
    let top = 100;
    const row = {
      getBoundingClientRect: () => ({
        x: 0,
        y: top,
        width: 50,
        height: 10,
        top,
        left: 0,
        right: 50,
        bottom: top + 10,
      }),
    };
    const point = createPointReference(20, 105, row);
    top = 40;
    expect(point.getBoundingClientRect()).toMatchObject({ x: 20, y: 45, left: 20, top: 45 });
    expect(point.contextElement).toBe(row);
  });
  it("makes a point behave like an element without a size", () => {
    expect(createPointReference(3, 4).getBoundingClientRect()).toEqual({
      x: 3,
      y: 4,
      width: 0,
      height: 0,
      left: 3,
      right: 3,
      top: 4,
      bottom: 4,
    });
  });
});
