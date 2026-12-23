import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Carousel, CarouselSlide, type CarouselProps } from "./carousel";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
// jsdom has no layout, so these use "fade", where every slide is a stop.
const setup = (props: Partial<CarouselProps> = {}) =>
  render(
    <Carousel aria-label="Photos" effect="fade" {...props}>
      <CarouselSlide>One</CarouselSlide>
      <CarouselSlide aria-label="Second">Two</CarouselSlide>
      <CarouselSlide>Three</CarouselSlide>
    </Carousel>,
  );
const current = () => document.querySelector("[data-active]")?.textContent;
const button = (name: string) => screen.getByRole("button", { name });

describe("<Carousel>", () => {
  it("names its parts", () => {
    setup();
    const region = screen.getByRole("region", { name: "Photos" });
    expect(region.getAttribute("aria-roledescription")).toBe("carousel");
    const slides = document.querySelectorAll(".nexa-carousel__slide");
    expect([...slides].map((slide) => slide.getAttribute("aria-label"))).toEqual([
      "1 of 3",
      "Second",
      "3 of 3",
    ]);
    expect(slides[1]!.hasAttribute("inert")).toBe(true);
  });

  it("goes with arrows, dots and keys, and stops at the ends", () => {
    const onIndexChange = vi.fn();
    setup({ onIndexChange });
    expect(button("Previous slide").getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(button("Next slide"));
    expect(current()).toBe("Two");
    expect(screen.getByRole("status").textContent).toBe("Second");
    fireEvent.click(button("Go to slide 3"));
    fireEvent.click(button("Next slide"));
    expect(current()).toBe("Three");
    fireEvent.keyDown(screen.getByRole("group", { name: "Photos" }), { key: "Home" });
    expect(current()).toBe("One");
    expect(onIndexChange.mock.calls.flat()).toEqual([1, 2, 0]);
  });

  it("goes round, and follows a controlled index", () => {
    const { rerender } = setup({ loop: true });
    fireEvent.click(button("Previous slide"));
    expect(current()).toBe("Three");
    rerender(
      <Carousel aria-label="Photos" effect="fade" index={1}>
        <CarouselSlide>One</CarouselSlide>
        <CarouselSlide>Two</CarouselSlide>
      </Carousel>,
    );
    expect(current()).toBe("Two");
  });

  it("moves by itself until someone pauses it", () => {
    vi.useFakeTimers();
    setup({ autoplay: true, interval: 1000 });
    for (const expected of ["Two", "Three", "One", "Two"]) {
      act(() => void vi.advanceTimersByTime(1000));
      expect(current()).toBe(expected);
    }
    expect(screen.getByRole("status").textContent).toBe("");
    fireEvent.click(button("Stop moving"));
    act(() => void vi.advanceTimersByTime(5000));
    expect(current()).toBe("Two");
    expect(button("Start moving")).toBeTruthy();
  });
});
