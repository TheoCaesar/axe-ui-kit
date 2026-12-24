import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SiteBanner } from "./site-banner";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

it("<SiteBanner> closes, and stays closed", () => {
  const onClose = vi.fn();
  const banner = (
    <SiteBanner closable storageKey="news-1" onClose={onClose} action={<button>Read</button>}>
      Version 2 is out
    </SiteBanner>
  );
  const { unmount } = render(banner);
  expect(screen.getByRole("region", { name: "Announcement" }).className).toContain("nexa-site-banner--solid");
  expect(screen.getByRole("button", { name: "Read" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(onClose).toHaveBeenCalledOnce();
  expect(screen.queryByRole("region")).toBeNull();
  unmount();
  render(banner);
  expect(screen.queryByRole("region")).toBeNull();
});
