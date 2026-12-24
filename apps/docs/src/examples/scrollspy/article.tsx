import { Scrollspy } from "@nexa-ui/react";
import { useRef } from "react";

const items = [
  { value: "trip-pack", label: "Pack your bag" },
  { value: "trip-train", label: "Take the train" },
  { value: "trip-tickets", label: "Tickets", level: 2 },
  { value: "trip-walk", label: "Walk to the hut" },
];

export default function Article() {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div style={{ display: "flex", gap: "2rem" }}>
      <div
        ref={box}
        tabIndex={0}
        role="region"
        aria-label="The trip"
        style={{ position: "relative", flex: 1, height: "16rem", overflow: "auto" }}
      >
        {items.map((item) => (
          <section key={item.value} style={{ minHeight: "12rem" }}>
            <h4 id={item.value}>{item.label}</h4>
            <p>Scroll, or press a link.</p>
          </section>
        ))}
      </div>
      <Scrollspy items={items} container={box} title="The trip" variant="pill" style={{ width: "12rem" }} />
    </div>
  );
}
