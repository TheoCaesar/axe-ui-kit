import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { Loader } from "./loader";

afterEach(cleanup);

it("<Loader> says what is going on", () => {
  render(<Loader label="Sending" showLabel variant="bars" />);
  const loader = screen.getByRole("status");
  expect(loader.textContent).toBe("Sending");
  expect(loader.querySelectorAll(".nexa-loader__shapes > span")).toHaveLength(3);
  expect(loader.className).toBe("nexa-loader nexa-loader--bars nexa-loader--md nexa-loader--primary");
});

it("<Loader> is only decoration without a label", () => {
  const { container } = render(<Loader label="" variant="pulse" />);
  expect(screen.queryByRole("status")).toBeNull();
  expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
});
