import { describe, expect, it } from "vitest";
import { createPointReference, getPlacementSide, mirrorPlacement } from "./floating";

describe("placements", () => {
  it("reads the side and mirrors left and right only", () => {
    expect(getPlacementSide("bottom-start")).toBe("bottom");
    expect(mirrorPlacement("right-start")).toBe("left-start");
    expect(mirrorPlacement("left")).toBe("right");
    expect(mirrorPlacement("top-end")).toBe("top-end");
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
