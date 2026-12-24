import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { InfiniteScroll } from "./infinite-scroll";

let show = () => {};
beforeEach(() => {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        show = () => callback([{ isIntersecting: true }]);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("<InfiniteScroll>", () => {
  it("loads near the end, and shows that it is busy", async () => {
    let done = () => {};
    const onLoadMore = vi.fn(() => new Promise<void>((resolve) => (done = resolve)));
    const { rerender } = render(<InfiniteScroll hasMore onLoadMore={onLoadMore} />);
    act(() => show());
    expect(onLoadMore).toHaveBeenCalledOnce();
    expect(screen.getByRole("status").textContent).toBe("Loading more…");
    await act(async () => done());
    expect(screen.getByRole("status").textContent).toBe("");
    rerender(<InfiniteScroll hasMore={false} onLoadMore={onLoadMore} />);
    expect(screen.getByRole("status").textContent).toBe("You have seen everything");
  });

  it("offers to try again", async () => {
    const onLoadMore = vi.fn().mockRejectedValueOnce(new Error("no")).mockResolvedValue(undefined);
    render(<InfiniteScroll hasMore onLoadMore={onLoadMore} />);
    await act(async () => show());
    expect(screen.getByRole("status").textContent).toBe("Could not load more");
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Try again" })));
    expect(onLoadMore).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("asks first with a button, or after a few times", async () => {
    const onLoadMore = vi.fn();
    const { rerender } = render(<InfiniteScroll hasMore mode="button" onLoadMore={onLoadMore} />);
    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    expect(onLoadMore).toHaveBeenCalledOnce();
    rerender(<InfiniteScroll hasMore autoLoads={2} onLoadMore={onLoadMore} />);
    act(() => show());
    expect(screen.getByRole("button", { name: "Load more" })).toBeTruthy();
  });
});
