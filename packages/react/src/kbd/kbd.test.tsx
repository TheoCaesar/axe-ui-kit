import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { Kbd } from "./kbd";

afterEach(cleanup);

it("<Kbd> shows one key, or the keys of a shortcut", () => {
  const { container, rerender } = render(<Kbd>Esc</Kbd>);
  const texts = () => [...container.querySelectorAll("kbd")].map((key) => key.textContent);
  expect(texts()).toEqual(["Esc"]);
  rerender(<Kbd keys="mod+shift+p" size="lg" variant="flat" />);
  expect(texts()).toEqual(["Ctrl", "Shift", "P"]);
  expect(container.firstElementChild?.className).toBe("nexa-kbd nexa-kbd--lg nexa-kbd--flat");
});
