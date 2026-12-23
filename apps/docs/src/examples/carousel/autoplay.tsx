import { Carousel, CarouselSlide } from "@nexa-ui/react";

const places = [
  { name: "Forest", color: "#14532d" },
  { name: "Ocean", color: "#0c4a6e" },
  { name: "Desert", color: "#7c2d12" },
  { name: "Night", color: "#312e81" },
  { name: "Stone", color: "#334155" },
];

export default function Autoplay() {
  return (
    <Carousel aria-label="Places" effect="fade" autoplay interval={4000} speed={1200} loop>
      {places.map((place) => (
        <CarouselSlide key={place.name}>
          <div
            style={{
              display: "grid",
              placeItems: "center",
              minHeight: 140,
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
  );
}
