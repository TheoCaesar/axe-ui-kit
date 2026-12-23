import {
  CAROUSEL_ALIGNMENTS,
  CAROUSEL_ARROWS,
  CAROUSEL_EFFECTS,
  CAROUSEL_INDICATORS,
  CAROUSEL_ORIENTATIONS,
  CAROUSEL_STEPS,
} from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../button/button";
import { Carousel, CarouselSlide } from "./carousel";

const places = [
  { name: "Forest", color: "#14532d" },
  { name: "Ocean", color: "#0c4a6e" },
  { name: "Desert", color: "#7c2d12" },
  { name: "Night", color: "#312e81" },
  { name: "Berry", color: "#831843" },
  { name: "Stone", color: "#334155" },
];
const slides = places.map(({ name, color }) => (
  <CarouselSlide key={name}>
    <div
      style={{
        display: "grid",
        placeItems: "center",
        height: "100%",
        minHeight: 180,
        borderRadius: 12,
        background: color,
        color: "#fff",
        fontSize: 24,
      }}
    >
      {name}
    </div>
  </CarouselSlide>
));

const meta = {
  title: "Components/Carousel",
  component: Carousel,
  parameters: { layout: "padded" },
  args: {
    "aria-label": "Places",
    orientation: "horizontal",
    effect: "slide",
    arrows: "inside",
    indicators: "dots",
    align: "start",
    step: "slide",
    slidesPerView: 1,
    loop: false,
    mouseDrag: true,
    autoplay: false,
    interval: 5000,
    speed: 400,
    children: slides,
    style: { maxWidth: 640 },
  },
  argTypes: {
    orientation: { control: "inline-radio", options: CAROUSEL_ORIENTATIONS },
    effect: { control: "inline-radio", options: CAROUSEL_EFFECTS },
    arrows: { control: "inline-radio", options: CAROUSEL_ARROWS },
    indicators: { control: "inline-radio", options: CAROUSEL_INDICATORS },
    align: { control: "inline-radio", options: CAROUSEL_ALIGNMENTS },
    step: { control: "inline-radio", options: CAROUSEL_STEPS },
    slidesPerView: { control: { type: "number", min: 1, max: 4, step: 0.1 } },
    autoplay: { control: "boolean" },
    interval: { control: { type: "number", min: 500, step: 500 }, if: { arg: "autoplay" } },
    speed: { control: { type: "range", min: 0, max: 3000, step: 100 } },
    children: { control: false },
  },
} satisfies Meta<typeof Carousel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const SeveralInView: Story = { args: { slidesPerView: 3, gap: 16, arrows: "outside", step: "view" } };

/** The next slide sticks out, so people see that there is more. */
export const Peek: Story = { args: { slidesPerView: 1.4, gap: 12, align: "center", arrows: "none" } };

export const Fade: Story = {
  args: { effect: "fade", loop: true, indicators: "numbers", autoplay: true, interval: 500, speed: 2100 },
};

/** Waits under the mouse and with keyboard focus. */
export const Autoplay: Story = { args: { autoplay: true, interval: 3000, loop: true } };

/** `speed` is how long a move takes, `interval` the time between two moves. */
export const SlowAutoplay: Story = {
  args: { autoplay: true, interval: 4000, speed: 1500, slidesPerView: 2, gap: 16, loop: true },
};

export const Vertical: Story = {
  args: { orientation: "vertical", height: 240, arrows: "outside", style: { maxWidth: 320 } },
};

export const OwnDots: Story = {
  args: {
    renderDot: (index) => <span style={{ width: 48, height: 32, background: places[index]?.color }} />,
  },
};

function ControlledDemo() {
  const [index, setIndex] = useState(2);
  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 640 }}>
      <Carousel aria-label="Places" index={index} onIndexChange={setIndex} indicators="none">
        {slides}
      </Carousel>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Button size="sm" onClick={() => setIndex(0)}>
          To the start
        </Button>
        Now: {places[index]?.name}
      </div>
    </div>
  );
}
export const Controlled: Story = { render: () => <ControlledDemo /> };
