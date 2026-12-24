import { STORE_BUTTON_STORES } from "@nexa-ui/core";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { StoreButton } from "./store-button";

afterEach(cleanup);

it("<StoreButton> is a link to every store", () => {
  render(STORE_BUTTON_STORES.map((store) => <StoreButton key={store} store={store} href={`#${store}`} />));
  expect(screen.getAllByRole("link")).toHaveLength(STORE_BUTTON_STORES.length);
  const apple = screen.getByRole("link", { name: "Download on the App Store" });
  expect(apple.getAttribute("href")).toBe("#app-store");
  expect(apple.getAttribute("rel")).toBe("noopener noreferrer");
});
