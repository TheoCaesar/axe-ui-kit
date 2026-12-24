import { SCROLL_TO_TOP_PLACEMENTS, SCROLL_TO_TOP_SIZES, SCROLL_TO_TOP_VARIANTS } from "@nexa-ui/core";
import { ScrollToTop } from "@nexa-ui/react";
import { useRef } from "react";
import { bool, number, oneOf, type Values } from "../controls";
import type { PlaygroundSpec } from "../playground";

function Demo(props: Values) {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div style={{ position: "relative", width: "20rem" }}>
      <div
        ref={box}
        tabIndex={0}
        role="region"
        aria-label="A long text"
        style={{ height: "14rem", overflow: "auto" }}
      >
        {Array.from({ length: 14 }, (_, i) => (
          <p key={i}>Scroll down, and the button shows up.</p>
        ))}
      </div>
      <ScrollToTop container={box} {...props} />
    </div>
  );
}

export default {
  controls: {
    threshold: number(80, 0, 400, 20),
    placement: oneOf(SCROLL_TO_TOP_PLACEMENTS, "bottom-end"),
    size: oneOf(SCROLL_TO_TOP_SIZES, "md"),
    variant: oneOf(SCROLL_TO_TOP_VARIANTS, "primary"),
    showProgress: bool(),
  },
  always: ["threshold"],
  render: (props) => <Demo {...props} />,
  react: (a) => `<ScrollToTop${a} />`,
  angular: (a) => `<button nexaScrollToTop${a}></button>`,
} satisfies PlaygroundSpec;
