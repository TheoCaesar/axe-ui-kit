import {
  CAROUSEL_ALIGNMENTS,
  CAROUSEL_ARROWS,
  CAROUSEL_EFFECTS,
  CAROUSEL_INDICATORS,
  CAROUSEL_STEPS,
} from "@nexa-ui/core";
import { Carousel, CarouselSlide } from "@nexa-ui/react";
import { bool, number, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

const places = [
  { name: "Forest", color: "#14532d" },
  { name: "Ocean", color: "#0c4a6e" },
  { name: "Desert", color: "#7c2d12" },
  { name: "Night", color: "#312e81" },
  { name: "Stone", color: "#334155" },
];

export default {
  wide: true,
  controls: {
    effect: oneOf(CAROUSEL_EFFECTS, "slide"),
    arrows: oneOf(CAROUSEL_ARROWS, "inside"),
    indicators: oneOf(CAROUSEL_INDICATORS, "dots"),
    slidesPerView: number(1, 1, 3, 0.1),
    gap: number(0, 0, 32, 4),
    align: oneOf(CAROUSEL_ALIGNMENTS, "start"),
    step: oneOf(CAROUSEL_STEPS, "slide", "stepBy"),
    loop: bool(),
    autoplay: bool(),
    interval: number(5000, 1000, 10000, 500),
    speed: number(400, 0, 3000, 100),
    mouseDrag: bool(true),
  },
  render: (props) => (
    <Carousel aria-label="Places" {...props}>
      {places.map((place) => (
        <CarouselSlide key={place.name}>
          <div
            style={{
              display: "grid",
              placeItems: "center",
              minHeight: 180,
              borderRadius: 12,
              background: place.color,
              color: "#fff",
            }}
          >
            {place.name}
          </div>
        </CarouselSlide>
      ))}
    </Carousel>
  ),
  react: (a) => `<Carousel aria-label="Places"${a}>
  <CarouselSlide>…</CarouselSlide>
  <CarouselSlide>…</CarouselSlide>
</Carousel>`,
  angular: (a) => `<section nexaCarousel ariaLabel="Places"${a}>
  <div nexaCarouselSlide>…</div>
  <div nexaCarouselSlide>…</div>
</section>`,
} satisfies PlaygroundSpec;
