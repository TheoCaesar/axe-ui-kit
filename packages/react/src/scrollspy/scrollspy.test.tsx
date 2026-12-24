import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Scrollspy } from "./scrollspy";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const items = [
  { value: "one", label: "One" },
  { value: "two", label: "Two", level: 2 },
];

it("<Scrollspy> marks the section you are reading, and jumps to another", () => {
  const scrollTo = vi.fn();
  document.documentElement.scrollTo = scrollTo;
  const top = (value: number) => () => ({ top: value, bottom: value, height: 0 }) as DOMRect;
  const onValueChange = vi.fn();
  render(
    <>
      <h2 id="one" ref={(el) => void (el && (el.getBoundingClientRect = top(20)))}>
        One
      </h2>
      <h2 id="two" ref={(el) => void (el && (el.getBoundingClientRect = top(900)))}>
        Two
      </h2>
      <Scrollspy items={items} title="Contents" offset={60} onValueChange={onValueChange} />
    </>,
  );
  expect(screen.getByRole("navigation", { name: "On this page" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "One" }).getAttribute("aria-current")).toBe("location");
  expect(onValueChange).toHaveBeenCalledWith("one");
  fireEvent.click(screen.getByRole("link", { name: "Two" }));
  expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 856 }));
  expect(document.activeElement?.id).toBe("two");
});
