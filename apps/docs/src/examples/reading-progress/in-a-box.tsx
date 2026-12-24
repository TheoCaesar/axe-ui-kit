import { ReadingProgress } from "@nexa-ui/react";
import { useRef } from "react";

export default function InABox() {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div>
      <ReadingProgress container={box} position="static" color="accent" size="lg" label="Terms" />
      <div
        ref={box}
        tabIndex={0}
        role="region"
        aria-label="Terms"
        style={{ height: "10rem", overflow: "auto" }}
      >
        {Array.from({ length: 10 }, (_, i) => (
          <p key={i}>{i + 1}. You read this before you say yes.</p>
        ))}
      </div>
    </div>
  );
}
