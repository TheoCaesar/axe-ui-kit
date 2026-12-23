import { Button, Carousel, CarouselSlide } from "@nexa-ui/react";
import { useState } from "react";

const places = [
  { name: "Forest", color: "#14532d" },
  { name: "Ocean", color: "#0c4a6e" },
  { name: "Desert", color: "#7c2d12" },
  { name: "Night", color: "#312e81" },
  { name: "Stone", color: "#334155" },
];

export default function Controlled() {
  const [index, setIndex] = useState(1);
  return (
    <div className="demo-stack">
      <Carousel
        aria-label="Places"
        index={index}
        onIndexChange={setIndex}
        renderDot={(dot) => <span style={{ width: 40, height: 28, background: places[dot]?.color }} />}
      >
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
      <div className="demo-row">
        <Button size="sm" variant="secondary" onClick={() => setIndex(0)}>
          To the start
        </Button>
        <span>You see {places[index]?.name}.</span>
      </div>
    </div>
  );
}
