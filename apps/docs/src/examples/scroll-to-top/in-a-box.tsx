import { ScrollToTop } from "@nexa-ui/react";
import { useRef } from "react";

const lines = Array.from({ length: 16 }, (_, i) => `Line ${i + 1}`);

export default function InABox() {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div style={{ position: "relative" }}>
      <div
        ref={box}
        tabIndex={0}
        role="region"
        aria-label="Lines"
        style={{ height: "12rem", overflow: "auto" }}
      >
        {lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <ScrollToTop container={box} threshold={60} variant="surface" showProgress />
    </div>
  );
}
