import { describe, expect, it } from "vitest";
import { getColumnsTemplate } from "./surface";

describe("getColumnsTemplate", () => {
  it("shares the room, and leaves it to the styles without a number", () => {
    expect(getColumnsTemplate(3)).toContain("(100% - var(--nexa-space-3) * 2) / 3");
    expect(getColumnsTemplate(undefined)).toBeUndefined();
  });
});
