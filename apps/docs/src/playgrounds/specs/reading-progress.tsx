import { READING_PROGRESS_COLORS, READING_PROGRESS_SIZES } from "@nexa-ui/core";
import { ReadingProgress } from "@nexa-ui/react";
import { useRef } from "react";
import { oneOf, type Values } from "../controls";
import type { PlaygroundSpec } from "../playground";

function Demo(props: Values) {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div style={{ width: "20rem" }}>
      <ReadingProgress container={box} position="static" {...props} />
      <div
        ref={box}
        tabIndex={0}
        role="region"
        aria-label="An article"
        style={{ height: "12rem", overflow: "auto" }}
      >
        {Array.from({ length: 12 }, (_, i) => (
          <p key={i}>Scroll down, and the line fills.</p>
        ))}
      </div>
    </div>
  );
}

export default {
  controls: {
    color: oneOf(READING_PROGRESS_COLORS, "primary"),
    size: oneOf(READING_PROGRESS_SIZES, "md"),
  },
  render: (props) => <Demo {...props} />,
  react: (a) => `<ReadingProgress${a} />`,
  angular: (a) => `<nexa-reading-progress${a} />`,
} satisfies PlaygroundSpec;
