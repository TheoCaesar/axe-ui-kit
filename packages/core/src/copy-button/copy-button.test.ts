import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createCopier, getCopyLabel, type CopyStatus } from "./copy-button";

const writeText = vi.fn<(text: string) => Promise<void>>();
beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  writeText.mockReset().mockResolvedValue();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("createCopier", () => {
  it("copies, says so, and goes back", async () => {
    const seen: CopyStatus[] = [];
    const copier = createCopier({ getSource: () => async () => "abc", onStatus: (s) => seen.push(s) });
    await copier.copy();
    expect(writeText).toHaveBeenCalledWith("abc");
    vi.runAllTimers();
    expect(seen).toEqual(["copied", "idle"]);
  });

  it("tells when it fails, and is quiet after destroy", async () => {
    writeText.mockRejectedValue(new Error("no"));
    const onStatus = vi.fn();
    const onError = vi.fn();
    const copier = createCopier({ getSource: () => "abc", onStatus, onError });
    await copier.copy();
    expect(onStatus).toHaveBeenLastCalledWith("error");
    expect(onError).toHaveBeenCalledOnce();
    copier.destroy();
    vi.runAllTimers();
    expect(onStatus).toHaveBeenCalledTimes(1);
  });

  it("has a label for each state", () => {
    expect(getCopyLabel("idle", { copy: "Kopieer" })).toBe("Kopieer");
    expect(getCopyLabel("copied")).toBe("Copied");
  });
});
