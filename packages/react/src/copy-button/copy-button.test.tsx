import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CopyButton } from "./copy-button";

const writeText = vi.fn();
beforeEach(() => {
  vi.useFakeTimers();
  writeText.mockReset().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
const press = async (name: string) => {
  await act(async () => void fireEvent.click(screen.getByRole("button", { name })));
};

describe("<CopyButton>", () => {
  it("copies, says so, and goes back", async () => {
    const onCopied = vi.fn();
    render(<CopyButton value="pnpm add" onCopied={onCopied} />);
    await press("Copy");
    expect(writeText).toHaveBeenCalledWith("pnpm add");
    expect(onCopied).toHaveBeenCalledWith("pnpm add");
    expect(screen.getByRole("button", { name: "Copied" })).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("Copied");
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByRole("button", { name: "Copy" })).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("keeps its name with only an icon", async () => {
    render(<CopyButton iconOnly value={() => "now"} labels={{ copy: "Copy the link" }} />);
    await press("Copy the link");
    expect(writeText).toHaveBeenCalledWith("now");
    expect(screen.getByRole("button", { name: "Copy the link" }).getAttribute("data-status")).toBe("copied");
  });

  it("tells when it did not work", async () => {
    writeText.mockRejectedValue(new Error("no"));
    const onError = vi.fn();
    render(<CopyButton value="x" onError={onError} />);
    await press("Copy");
    expect(screen.getByRole("status").textContent).toBe("Could not copy");
    expect(onError).toHaveBeenCalledOnce();
  });
});
