import { describe, expect, it, vi } from "vitest";
import { goBack } from "./utility-buttons";

describe("goBack", () => {
  const win = (length: number) => ({ history: { length, back: vi.fn() }, location: { assign: vi.fn() } });

  it("goes a page back", () => {
    const one = win(3);
    goBack(one, "/list");
    expect(one.history.back).toHaveBeenCalledOnce();
    expect(one.location.assign).not.toHaveBeenCalled();
  });

  it("uses the fallback in a new tab", () => {
    const one = win(1);
    goBack(one, "/list");
    expect(one.location.assign).toHaveBeenCalledWith("/list");
    const two = win(1);
    goBack(two);
    expect(two.history.back).toHaveBeenCalledOnce();
  });
});
