import { signal } from "@angular/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  CAROUSEL_ALIGNMENTS,
  CAROUSEL_ARROWS,
  CAROUSEL_EFFECTS,
  CAROUSEL_INDICATORS,
  CAROUSEL_ORIENTATIONS,
  CAROUSEL_STEPS,
  type CarouselOptions,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NEXA_CAROUSEL } from "./carousel";

const places = [
  { name: "Forest", color: "#14532d" },
  { name: "Ocean", color: "#0c4a6e" },
  { name: "Desert", color: "#7c2d12" },
  { name: "Night", color: "#312e81" },
  { name: "Berry", color: "#831843" },
  { name: "Stone", color: "#334155" },
];
const slides = `@for (place of places; track place.name) {
  <div nexaCarouselSlide>
    <div
      style="display: grid; place-items: center; height: 100%; min-height: 180px; border-radius: 12px; color: #fff; font-size: 24px"
      [style.background]="place.color"
    >
      {{ place.name }}
    </div>
  </div>
}`;

interface Args extends Required<CarouselOptions> {
  gap?: number;
  autoplay: boolean;
  interval: number;
  height?: number;
  maxWidth: number;
}
const imports = [...NEXA_CAROUSEL, NexaButton];

const meta: Meta<Args> = {
  title: "Components/Carousel",
  parameters: { layout: "padded" },
  args: {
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
    maxWidth: 640,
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
  },
  render: (args) => ({
    props: { gap: undefined, height: undefined, ...args, places },
    moduleMetadata: { imports },
    template: `<section
      nexaCarousel
      ariaLabel="Places"
      [style.max-width.px]="maxWidth"
      [orientation]="orientation"
      [effect]="effect"
      [arrows]="arrows"
      [indicators]="indicators"
      [align]="align"
      [stepBy]="step"
      [slidesPerView]="slidesPerView"
      [loop]="loop"
      [mouseDrag]="mouseDrag"
      [autoplay]="autoplay"
      [interval]="interval"
      [speed]="speed"
      [gap]="gap"
      [height]="height"
    >${slides}</section>`,
  }),
};
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

export const SeveralInView: Story = { args: { slidesPerView: 3, gap: 16, arrows: "outside", step: "view" } };

/** The next slide sticks out, so people see that there is more. */
export const Peek: Story = { args: { slidesPerView: 1.4, gap: 12, align: "center", arrows: "none" } };

export const Fade: Story = { args: { effect: "fade", loop: true, indicators: "numbers" } };

/** Waits under the mouse and with keyboard focus. */
export const Autoplay: Story = { args: { autoplay: true, interval: 3000, loop: true } };

/** `speed` is how long a move takes, `interval` the time between two moves. */
export const SlowAutoplay: Story = {
  args: { autoplay: true, interval: 4000, speed: 1500, slidesPerView: 2, gap: 16, loop: true },
};

export const Vertical: Story = {
  args: { orientation: "vertical", height: 240, arrows: "outside", maxWidth: 320 },
};

export const OwnDots: Story = {
  render: () => ({
    props: { places },
    moduleMetadata: { imports },
    template: `<section nexaCarousel ariaLabel="Places" style="max-width: 640px">
      ${slides}
      <ng-template nexaCarouselDot let-index>
        <span style="width: 48px; height: 32px" [style.background]="places[index]?.color"></span>
      </ng-template>
    </section>`,
  }),
};

export const Controlled: Story = {
  render: () => ({
    props: { places, index: signal(2) },
    moduleMetadata: { imports },
    template: `<div style="display: grid; gap: 12px; max-width: 640px">
      <section nexaCarousel ariaLabel="Places" indicators="none" [(index)]="index">${slides}</section>
      <div style="display: flex; align-items: center; gap: 12px">
        <button nexaButton size="sm" (click)="index.set(0)">To the start</button>
        Now: {{ places[index()]?.name }}
      </div>
    </div>`,
  }),
};
